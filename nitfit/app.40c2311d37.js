const EXERCISES = [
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
{ id: "neck_flex", n: "Neck flexion", m: "Neck", eq: "plate", kind: "i", r: [15, 15], rest: 60, cue: "Face up on a bench, head off the end, light plate on your forehead over a towel. Slow, small range." },
{ id: "neck_side", n: "Side neck raise", m: "Neck", eq: "plate", kind: "i", r: [15, 15], rest: 60, each: 1, cue: "Lie on your side, head off the bench, light plate on the side of your head. Each side." },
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
{ id: "cable_ohp_1arm", n: "One-arm cable shoulder press", m: "Shoulders", eq: "cable", kind: "c", r: [8, 12], rest: 90, each: 1, cue: "Low pulley, handle at your shoulder, press straight up. Each arm." },
{ id: "bb_ohp", n: "Barbell overhead press", m: "Shoulders", eq: "bb", kind: "c", r: [6, 10], rest: 150, cue: "Squeeze your bum and keep your ribs down so your lower back doesn't arch." },
{ id: "db_ohp", n: "Seated dumbbell shoulder press", m: "Shoulders", eq: "db", kind: "c", r: [8, 10], rest: 120, cue: "Back flat on the bench. Weight is per dumbbell." },
{ id: "cable_lat_raise", n: "Cable lateral raise (cuff)", m: "Side delts", eq: "cable", kind: "i", r: [12, 15], rest: 60, each: 1, cue: "Cuff on the wrist, cable behind you. Lead with the elbow. Each arm." },
{ id: "db_lat_raise", n: "Dumbbell lateral raise", m: "Side delts", eq: "db", kind: "i", r: [12, 20], rest: 60, cue: "Lead with the elbow, stop at shoulder height. No swinging." },
{ id: "rev_pec_deck", n: "Reverse pec deck", m: "Rear delts", eq: "machine", kind: "i", r: [12, 20], rest: 60, cue: "Face the pad. Push out with the back of the shoulder, not by squeezing the shoulder blades." },
{ id: "face_pull", n: "Face pull", m: "Rear delts", eq: "cable", kind: "i", r: [15, 20], rest: 60, cue: "Rope to your forehead, knuckles to the ceiling. This keeps your shoulders back." },
{ id: "plank", n: "Plank", m: "Core", eq: "bw", kind: "core", t: 1, r: [30, 60], rest: 60, cue: "Squeeze the glutes, ribs tucked." },
{ id: "hang_leg_raise", n: "Hanging leg raise", m: "Core", eq: "bw", kind: "core", r: [8, 15], rest: 75, cue: "Curl the hips up, don't just swing the legs." },
{ id: "cable_crunch", n: "Cable crunch", m: "Core", eq: "cable", kind: "core", r: [12, 18], rest: 75, cue: "Round your spine down. Hips don't move." },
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
const DAYS = {
legsA: { name: "Legs A", sub: "Quads, glutes, calves, abs", cool: "legs", items: [
{ ex: "squat", sets: 3, r: [6, 10], tip: "Stop 1 to 2 reps before failure. No grinding." },
{ ex: "hack_squat", sets: 2, r: [8, 12], tip: "No hack squat free? Use the leg press, feet low." },
{ ex: "leg_ext", sets: 3, r: [12, 20], ss: "A", tip: "Last set to failure, then a drop set. 1 sec squeeze at the top." },
{ ex: "calf_standing", sets: 4, r: [10, 15], ss: "A", tip: "2 sec pause in the stretch at the bottom. No bouncing." },
{ ex: "hip_thrust", sets: 3, r: [8, 12], tip: "1 sec squeeze at the top. Chin tucked." },
{ ex: "lying_leg_curl", sets: 2, r: [10, 15], ss: "B" },
{ ex: "cable_crunch", sets: 4, r: [10, 15], ss: "B" },
{ ex: "neck_flex", sets: 2, r: [15, 25], tip: "Light and slow." },
] },
chestA: { name: "Push A", full: "Chest A + Shoulders + Triceps", sub: "Upper chest, side delts", cool: "chest", items: [
{ ex: "inc_db_press", sets: 3, r: [6, 10], tip: "Main lift. Deep stretch at the bottom, control the way down." },
{ ex: "mach_inc_press", sets: 3, r: [8, 12] },
{ ex: "pec_deck", sets: 2, r: [12, 15], tip: "Last set to failure. Add lengthened partials at the end." },
{ ex: "cable_lat_raise", sets: 3, r: [12, 20], ss: "A", tip: "Last set to failure, then a drop set." },
{ ex: "calf_seated", sets: 3, r: [12, 20], ss: "A", tip: "Full stretch at the bottom." },
{ ex: "bb_ohp", sets: 2, r: [6, 10], tip: "Only 2 sets. Front delts get the rest from pressing." },
{ ex: "db_lat_raise", sets: 3, r: [12, 20], ss: "B" },
{ ex: "tri_overhead", sets: 2, r: [10, 15], ss: "B", tip: "Long head stretch. Elbows up." },
{ ex: "tri_pushdown", sets: 2, r: [12, 15], tip: "Multi bar works fine." },
] },
backA: { name: "Pull A", full: "Back A + Biceps + Traps", sub: "Your lat block, upper back", cool: "back", items: [
{ ex: "pulldown", sets: 3, r: [8, 12], ss: "A", tip: "Narrow neutral handle. Last set to failure, then partials with straps." },
{ ex: "straight_arm", sets: 3, r: [10, 15], ss: "A", tip: "Straight bar. Arms long, feel the lats stretch at the top." },
{ ex: "pullup", sets: 2, r: [6, 12], tip: "To failure. Full hang at the bottom." },
{ ex: "chest_sup_row", sets: 3, r: [8, 12], tip: "Elbows out wide = upper back. Squeeze 1 sec at the top." },
{ ex: "wide_cable_row", sets: 3, r: [10, 12], tip: "Wide handle, pull to your chest, elbows out." },
{ ex: "rev_pec_deck", sets: 3, r: [15, 20], ss: "B" },
{ ex: "face_pull", sets: 2, r: [15, 15], ss: "B", tip: "For posture. Pull to your forehead, thumbs back." },
{ ex: "incline_curl", sets: 3, r: [8, 12], tip: "Let the arm hang back for the long head stretch." },
{ ex: "shrug", sets: 2, r: [10, 15], ss: "C", tip: "1 sec hold at the top. No rolling." },
{ ex: "wrist_curl", sets: 2, r: [15, 20], ss: "C" },
] },
legsB: { name: "Legs B", sub: "Hamstrings, quads, glutes, calves, abs", cool: "legs", items: [
{ ex: "rdl", sets: 3, r: [6, 10], tip: "Stop 1 to 2 reps before failure." },
{ ex: "bulgarian", sets: 3, r: [8, 12], tip: "Hate it too much? Swap to single leg leg press, same sets." },
{ ex: "leg_press", sets: 2, r: [10, 15], tip: "Feet low for quads." },
{ ex: "leg_ext", sets: 2, r: [15, 20], ss: "A", tip: "Last set to failure." },
{ ex: "calf_standing", sets: 4, r: [10, 15], ss: "A" },
{ ex: "abductor", sets: 3, r: [15, 20], tip: "Lean forward a little." },
{ ex: "seated_leg_curl", sets: 2, r: [10, 15], ss: "B" },
{ ex: "hang_leg_raise", sets: 4, r: [10, 15], ss: "B" },
{ ex: "neck_side", sets: 2, r: [15, 20], tip: "Light and slow." },
] },
chestB: { name: "Push B", full: "Chest B + Shoulders + Arms", sub: "Chest, side delts, arms", cool: "chest", items: [
{ ex: "inc_smith_press", sets: 3, r: [6, 10] },
{ ex: "flat_db_press", sets: 3, r: [8, 12], tip: "Middle and lower chest." },
{ ex: "cable_fly_low", sets: 2, r: [12, 15], tip: "Upper chest. Last set to failure." },
{ ex: "cable_lat_raise", sets: 3, r: [12, 20], ss: "A", tip: "Last set to failure, then a drop set." },
{ ex: "calf_standing", sets: 3, r: [10, 15], ss: "A" },
{ ex: "db_lat_raise", sets: 3, r: [12, 20] },
{ ex: "preacher_curl", sets: 3, r: [8, 12], ss: "B" },
{ ex: "skullcrusher", sets: 3, r: [8, 12], ss: "B" },
{ ex: "hammer_curl", sets: 2, r: [10, 15], ss: "C" },
{ ex: "tri_pushdown", sets: 2, r: [12, 15], ss: "C" },
] },
backB: { name: "Upper", full: "Back B + Chest C + Shoulders", sub: "Upper back, chest pump", cool: "back", items: [
{ ex: "wide_cable_row", sets: 3, r: [8, 12], ss: "A", tip: "Wide handle, to the chest, elbows out." },
{ ex: "mach_chest_press", sets: 3, r: [12, 20], ss: "A", tip: "Pump work, close to failure. Its own lift so it does not mess with your Monday incline numbers." },
{ ex: "pulldown_close", sets: 2, r: [10, 12], ss: "B", tip: "Smallest close neutral handle." },
{ ex: "cable_fly_mid", sets: 2, r: [12, 15], ss: "B", tip: "Same cable station." },
{ ex: "sa_pulldown", sets: 2, r: [10, 12] },
{ ex: "y_raise", sets: 2, r: [12, 15], tip: "2.5 kg. Mid and lower traps, posture." },
{ ex: "cable_lat_raise", sets: 3, r: [12, 20], ss: "C" },
{ ex: "rev_pec_deck", sets: 3, r: [15, 20], ss: "C" },
{ ex: "face_pull", sets: 2, r: [15, 15] },
{ ex: "cable_curl", sets: 2, r: [10, 15] },
{ ex: "shrug", sets: 2, r: [10, 15], ss: "D" },
{ ex: "reverse_curl", sets: 2, r: [15, 20], ss: "D" },
] },
};
function dayShort(n) {
n = String(n || ""); if (/^Back B \+ Chest/.test(n)) return "Upper";
const m = /^(Chest|Back)\b[A-Za-z +]*? ([ABC])\b/.exec(n); return m ? (m[1] === "Chest" ? "Push " : "Pull ") + m[2] : n;
}
const dayFull = dk => DAYS[dk].full || DAYS[dk].name;
const DAYMAP = ["legsA", "chestA", "backA", "legsB", "chestB", "backB", null];
const DAY_KEYS = ["legsA", "chestA", "backA", "legsB", "chestB", "backB"];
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
const BODY = {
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
const MUSCLE_GROUPS = {
Upper: ["Chest", "Upper Back", "Lats", "Traps", "Front Delts", "Side Delts", "Rear Delts", "Biceps", "Triceps", "Forearms", "Neck"],
Lower: ["Abs", "Obliques", "Lower Back", "Glutes", "Quads", "Hamstrings", "Adductors", "Calves"],
};
const ALL_MUSCLES = MUSCLE_GROUPS.Upper.concat(MUSCLE_GROUPS.Lower);
const MUSCLE_VIEW = {
Chest: ["front", "up"], "Front Delts": ["front", "up"], "Side Delts": ["front", "up"], Biceps: ["front", "up"], Forearms: ["front", "up"], Abs: ["front", "mid"], Obliques: ["front", "mid"], Neck: ["front", "up"],
Quads: ["front", "low"], Adductors: ["front", "low"], Traps: ["back", "up"], "Rear Delts": ["back", "up"], "Upper Back": ["back", "up"], Lats: ["back", "up"],
"Lower Back": ["back", "mid"], Triceps: ["back", "up"], Glutes: ["back", "mid"], Hamstrings: ["back", "low"], Calves: ["back", "low"],
};
const CROP = { up: "26 40 148 150", mid: "26 120 148 150", low: "36 220 128 200", full: "14 0 172 460" };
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
const kgTxt = k => (Math.round(k * 100) / 100).toString();
function snap(kg, step, dir) {
if (!step) return Math.max(0, Math.round(kg * 2) / 2);
const f = dir < 0 ? Math.floor : dir > 0 ? Math.ceil : Math.round;
return Math.max(step, f(kg / step + (dir ? 0 : 1e-9)) * step);
}
const e1rm = (kg, reps) => kg > 0 ? kg * (1 + Math.min(reps, 30) / 30) : reps;
const fill = (n, v) => Array.from({ length: n }, () => v);
const unit = ex => ex.t ? " s" : "";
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
function stalled(hist) {
if (hist.length < 6) return false;
const best = h => Math.max(...h.sets.map(s => e1rm(s.kg || 0, s.reps)));
const b = hist.map(best), before = Math.max(...b.slice(0, -4)), recent = Math.max(...b.slice(-4));
return recent <= before * 1.002;
}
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
function rirTargets(ex, item, week, n) {
if (item && item.light) return fill(n, 3);   // 15.32: week 1, bad days, deloads and comebacks are set by brainRir()
const comp = ex.kind === "c";
return Array.from({ length: n }, (_, k) => k === n - 1 ? (comp ? 1 : 0) : (comp ? 2 : 1));
}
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
const BRAIN = {
rirBias: 1,            // T6: people guess about 1 rep too few left. Tapped F (0) is never corrected.
e1rmMaxRtf: 20,        // T13: no estimated max when reps to failure are over 20
bigJump: 0.10,         // T12: a jump over 10% is a big jump
overshoot: 5,          // T12: reps above the top allowed while waiting for a big jump
loadUpGap: -1,         // T11, T15: a set counts as "at the top" if it was at most 1 rep harder than planned
skipGap: 2,            // T15: every set 2 or more reps easier than planned = skip ahead
hardGap: -2,           // T15: 2 or more reps harder than planned
skipMaxPct: 0.25,      // safety: skip ahead never adds more than 25% in one go
spikeE1: 0.08, spikeKg: 0.15, dipE1: 0.08, levelOf: 3,   // T16
repRound: 0.34,        // predicted reps: 11.7 counts as 12, 11.5 stays 11
maxPredReps: 30,       // a weight you pick yourself: reps shown up to 30
bands: { HEAVY: [6, 10], MAIN: [8, 15], SMALL: [12, 20] },   // T4
plateauExp: 3, plateauGain: 0.01, plateauLook: 6, bandDays: 28,   // T17, T18
learning: 3,           // T31: first 3 exposures of an exercise are LEARNING
hardRir: 4,            // T1: hard set = RIR 0 to 4
sleepFlagMin: 360, sleepAvgMin: 390, sleepLowMin: 240,   // T55, T56: 6 h, 6.5 h, 4 h
deloadGapDays: 28,     // T21: no deload within 4 weeks of the last
score: { sets: 45, ex: 25, effort: 15, pr: 5, prMax: 10, extra: 5, extraSets: 4, trumpCap: 90 },   // T72
wAlpha: 0.1, wOutlier: 2,   // T64
};
const BRAIN_PROFILE_DEFAULT = {
rirBias: BRAIN.rirBias,
bar: { bb: 20, smith: 0 },   // kg of the bar, added to the plates for the maths (Smith: still to confirm with Nit)
weak: ["Quads", "Hamstrings", "Calves", "Biceps", "Triceps", "Core", "Glutes"],   // Phase 1 focus first (legs, calves), then arms
hold: ["Side delts", "Lats"],   // T35: kept, never get intensifiers (T44.5)
trainDays: 6,
phases: [   // T63, T68
{ to: "2027-04-30", mode: "bulk", rate: 0.4, band: [0.25, 0.55] },
{ to: "2027-06-30", mode: "cut", rate: -0.4, band: [-0.5, -0.35] },
{ to: "9999-12-31", mode: "keep", rate: 0, band: [-0.15, 0.15] },
],
foodMore: ["half a shake of milk, oats, banana and peanut butter", "2 eggs plus half a plate of rice"],
foodLess: ["half the rice at dinner", "skip the sugar in your coffee"],
};
function brainProfile() {
const p = (typeof KV !== "undefined" && KV.profile) || {};
return Object.assign({}, BRAIN_PROFILE_DEFAULT, p);
}
const brainPhase = d => { const ph = brainProfile().phases; return ph.find(x => d <= x.to) || ph[ph.length - 1]; };
const bandOf = (lo, hi) => hi <= 10 ? "HEAVY" : lo >= 12 ? "SMALL" : "MAIN";
function corrRir(rir, bias) { if (rir == null) return null; return rir <= 0 ? 0 : rir + bias; }
function e1Of(kg, rtf) { return kg > 0 && rtf <= BRAIN.e1rmMaxRtf ? kg * (1 + rtf / 30) : null; }
function predReps(e1, kg, tRir, bias) { if (!e1 || !kg) return null; const b = bias == null ? bBias() : bias, t = tRir <= 0 ? 0 : tRir + b; return Math.floor(30 * (e1 / kg - 1) - t + BRAIN.repRound); }
function median(a) { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
const bBias = () => brainProfile().rirBias;
function brainSetE1(s, bias, ex) {
const b = bias == null ? bBias() : bias, r = corrRir(s.p > 0 ? 0 : s.rir, b), rtf = (s.reps || 0) + (r == null ? 0 : r), L = (s.kg || 0) > 0 ? (s.kg || 0) + barOf(ex) : 0;
return { rtf, e1: e1Of(L, rtf), show: L * (1 + Math.min(rtf, 30) / 30) };
}
function measure(h, ex, bias) {
const bar = barOf(ex), n = h.sets.length, defT = rirTargets(ex, null, 99, n);
const sets = h.sets.map((s, k) => {
const reps = s.q === "cheated" ? Math.max(0, s.reps - 2) : s.reps;
const tRir = s.tRir != null ? s.tRir : defT[k];
const rir = s.p > 0 ? 0 : s.rir, cr = corrRir(rir, bias), rtf = reps + (cr == null ? corrRir(tRir, bias) : cr);
return { kg: s.kg || 0, reps, rir, tRir, rtf, gap: rir == null ? 0 : rir - tRir, e1: e1Of((s.kg || 0) > 0 ? (s.kg || 0) + bar : 0, rtf) };   // gap: what you tapped minus what was planned
});
const e1s = sets.map(s => s.e1).filter(x => x != null);
const cnt = {}; sets.forEach(s => cnt[s.kg] = (cnt[s.kg] || 0) + 1);
const kg = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || b - a)[0];
return { d: h.d, sid: h.sid, sets, kg, top: Math.max(...sets.map(s => s.kg)), e1: e1s.length ? Math.max(...e1s) : null };
}
function classify(ms) {
const acc = [];
ms.forEach((m, i) => {
const lv = acc.filter(a => a.e1 != null).slice(-BRAIN.levelOf).map(a => a.e1);
if (!lv.length || m.e1 == null) { m.kind = "ok"; acc.push(m); return; }
const level = median(lv), lastKg = acc[acc.length - 1].kg;
const spike = m.e1 > level * (1 + BRAIN.spikeE1) || (lastKg > 0 && m.top > lastKg * (1 + BRAIN.spikeKg));
const dip = m.e1 < level * (1 - BRAIN.dipE1);
if (!spike && !dip) { m.kind = "ok"; acc.push(m); return; }
m.kind = spike ? "spike" : "dip"; m.was = m.kind;
const win = ms.slice(Math.max(0, i - 2), i + 1).filter(x => x.kind === m.kind);
if (win.length >= 2) { win.forEach(x => { if (!acc.includes(x)) { x.kind = "ok"; acc.push(x); } }); acc.sort((a, b) => ms.indexOf(a) - ms.indexOf(b)); }
});
return acc;
}
const neighbourBand = (b, ex) => b === "HEAVY" ? "MAIN" : b === "SMALL" ? "MAIN" : (ex.kind === "c" ? "HEAVY" : "SMALL");
function plateauScan(ex, ms, flagOf, foodFirst) {
const plan = bandOf(ex.r[0], ex.r[1]); let block = null, noProg = 0, flagged = 0, waitFood = 0; const e1s = [], repBest = {}, events = [];
ms.forEach((m, i) => {
if (block && m.d > block.end) block = null;
const prev = e1s.slice(-BRAIN.plateauLook).filter(x => x != null), pmax = prev.length ? Math.max(...prev) : null;
let repPR = false; m.sets.forEach(s => { if (repBest[s.kg] != null && s.reps > repBest[s.kg]) repPR = true; });
const prog = i < 1 || repPR || (m.e1 != null && pmax != null && m.e1 >= pmax * (1 + BRAIN.plateauGain));
m.sets.forEach(s => { repBest[s.kg] = Math.max(repBest[s.kg] || 0, s.reps); }); e1s.push(m.e1);
if (prog) { noProg = 0; flagged = 0; return; }
noProg++; if (flagOf && flagOf(m.d)) flagged++;
if (noProg < BRAIN.plateauExp - 1 + waitFood || flagged > 1) return;   // 3 sessions on the same numbers = the first one plus 2 with no progress (rulebook test 9)
if (!waitFood && foodFirst && foodFirst(m.d)) { waitFood = 2; events.push({ d: m.d, food: 1 }); return; }   // T17.4: eat more first, wait 2 more
waitFood = 0; noProg = 0; flagged = 0;
if (!block) { const b = neighbourBand(plan, ex); block = { start: addDaysB(m.d, 1), end: addDaysB(m.d, BRAIN.bandDays), band: b, r: BRAIN.bands[b], step: 1 }; }
else block.step = 2;
events.push({ d: m.d, step: block.step });
});
return { block, events, plan };
}
const addDaysB = (d, n) => { const t = new Date(d + "T12:00:00"); t.setDate(t.getDate() + n); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); };
const daysB = (a, b) => Math.round((Date.parse(b + "T12:00:00") - Date.parse(a + "T12:00:00")) / 864e5);
const fitN = (arr, n) => { const r = arr.slice(0, n); while (r.length < n) r.push(r[r.length - 1]); return r; };
const niceD = d => { const t = new Date(d + "T12:00:00"); return t.getDate() + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][t.getMonth()]; };
const stepUp = (w, step) => Math.round(Math.ceil((w + 1e-6) / step) * step * 100) / 100;
const stepDn = (w, step) => Math.max(step, Math.round(Math.floor((w - 1e-6) / step) * step * 100) / 100);
const BRAIN_RATIO = {
inc_db_press: [["flat_db_press", .85]], flat_db_press: [["inc_db_press", 1.15]], inc_smith_press: [["flat_smith", .85], ["inc_db_press", 1.7]], flat_smith: [["inc_smith_press", 1.15]],
mach_inc_press: [["inc_smith_press", 1], ["inc_db_press", 1.8]], smith_squat: [["squat", .9]], squat: [["smith_squat", 1.1]], leg_press_high: [["leg_press", .9]], leg_press: [["leg_press_high", 1.1]],
db_curl: [["hammer_curl", .9], ["incline_curl", 1.2]], incline_curl: [["db_curl", .8]], hammer_curl: [["db_curl", 1.1]], preacher_curl: [["db_curl", .9]],
pulldown_close: [["pulldown", 1]], pulldown: [["pulldown_close", 1]], cable_row: [["pulldown", .9]], db_row: [["chest_sup_row", 1.1]], chest_sup_row: [["db_row", .9]],
tri_pushdown: [["rope_pushdown", 1.1]], rope_pushdown: [["tri_pushdown", .9]], tri_overhead: [["tri_pushdown", .8]], db_lat_raise: [["cable_lat_raise", 1]], cable_lat_raise: [["db_lat_raise", 1]],
calf_seated: [["calf_standing", .6]], calf_standing: [["calf_seated", 1.6]], cable_fly_low: [["cable_fly_mid", 1]], pec_deck: [["mach_inc_fly", 1]], mach_inc_fly: [["pec_deck", 1]],
rev_pec_deck: [["face_pull", 1.3]], face_pull: [["rev_pec_deck", .75]], bb_ohp: [["db_ohp", 1.6]], db_ohp: [["bb_ohp", .6]], rdl: [["deadlift", .7]],
};
function brainSeedFrom(ex, d, bias) {
for (const [id, ratio] of BRAIN_RATIO[ex.id] || []) {
const h = brainHist(id).filter(x => x.d < d); if (!h.length) continue;
const rel = getEx(id) || { r: [8, 12], kind: "c" }, m = measure(h[h.length - 1], rel, bias); if (!m.e1) continue;
return { id, e1: m.e1 * ratio, name: rel.n || id };
}
return null;
}
let BRAIN_CACHE = { sig: "", day: {} };
function brainSig() { return (typeof EV !== "undefined" ? EV.length + ":" + (EV.length ? EV[EV.length - 1].id : "") : "") + ":" + (typeof KV !== "undefined" && KV.profile ? JSON.stringify(KV.profile).length : 0) + ":" + (typeof today === "function" ? today() : ""); }
function brainCacheOk() { const s = brainSig(); if (s !== BRAIN_CACHE.sig) BRAIN_CACHE = { sig: s, day: {} }; }
function brainAllSessions() { brainCacheOk(); const C = BRAIN_CACHE.day; return C.all || (C.all = (typeof sessionsSorted === "function" ? sessionsSorted() : []).filter(s => sessionSets(s.id).length)); }
function brainSessions() { brainCacheOk(); const C = BRAIN_CACHE.day; return C.ses || (C.ses = brainAllSessions().filter(s => !s.seed)); }
const brainHist = (id, skip) => (typeof histFor === "function" ? histFor(id, skip) : []).filter(h => !h.seed);
const barOf = ex => { if (!ex) return 0; const b = brainProfile().bar || {}; return ex.eq === "bb" ? (b.bb != null ? b.bb : 20) : ex.eq === "smith" ? (b.smith || 0) : 0; };
function sleepMin(d) { try { const g = typeof n4ghDay === "function" && n4ghDay(d); return g && g.sl ? g.sl : null; } catch (_) { return null; } }
function checkinOf(d) { return (typeof KV !== "undefined" && KV["checkin:" + d]) || null; }   // "good" | "ok" | "bad"; none = ok (T59.5)
function brainFlag(d) { const sl = sleepMin(d), bad = checkinOf(d) === "bad"; return { sleep: sl != null && sl < BRAIN.sleepFlagMin, bad, low: sl != null && sl < BRAIN.sleepLowMin, sl, on: (sl != null && sl < BRAIN.sleepFlagMin) || bad }; }
function brainRamp(d) {
const ds = [...new Set(brainSessions().filter(s => s.d <= d).map(s => s.d))];
if (!ds.includes(d)) ds.push(d);
ds.sort();
for (let i = ds.length - 1; i > 0; i--) {
const a = ds[i - 1], b = ds[i], gap = daysB(a, b), since = daysB(b, d);
if (since > 14) break;
if (gap < 7) continue;
if (gap <= 13) return since === 0 ? { pct: .95, setPct: 1, rir: 2, from: a, gap, wk: 1 } : null;
if (gap <= 28) return since < 7 ? { pct: .9, setPct: .6, rir: 2, from: a, gap, wk: 1 } : null;
return since < 7 ? { pct: .8, setPct: .5, rir: 3, from: a, gap, wk: 1 } : since < 14 ? { pct: .9, setPct: .75, rir: 2, from: a, gap, wk: 2 } : null;
}
return null;
}
function brainExAll() {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C.exAll) return C.exAll;
const bias = bBias(), out = {};
Object.keys((typeof S !== "undefined" && S && S.byEx) || {}).forEach(id => {
const ex = getEx(id); if (!ex || ex.eq === "bw" || ex.t) return;
const h = brainHist(id); if (!h.length) return;
const ms = h.map(x => measure(x, ex, bias)); classify(ms);
out[id] = { ms, ev: plateauScan(ex, ms).events.filter(e => !e.food).map(e => e.d) };
});
return (C.exAll = out);
}
function brainSignals(t) {
const from = addDaysB(t, -14), bias = bBias(), A0 = brainExAll();
let A = 0, D = 0;
Object.keys(A0).forEach(id => {
const { ms, ev } = A0[id], past = ms.filter(m => m.d < t);
if (past.length <= BRAIN.learning + 2 || !past.some(m => m.d >= from)) return;   // T31: a LEARNING exercise is not a fatigue signal
if (past.some(m => m.d >= from && m.was === "dip") || ev.some(e => e >= from && e < t)) A++;
const now = past.filter(m => m.d >= addDaysB(t, -7)), then = past.filter(m => m.d >= addDaysB(t, -28) && m.d <= addDaysB(t, -18));
for (const m of now) { const o = then.find(x => x.kg === m.kg && Math.abs(x.sets[0].reps - m.sets[0].reps) <= 1); if (!o) continue;
const cr = ss => ss.filter(s => s.rir != null).map(s => corrRir(s.rir, bias)), a = cr(m.sets), b = cr(o.sets);
if (a.length && b.length && (b.reduce((x, y) => x + y, 0) / b.length) - (a.reduce((x, y) => x + y, 0) / a.length) >= 2) { D++; break; } }
});
const last6 = brainSessions().filter(s => s.d < t).slice(-6), B = last6.filter(s => checkinOf(s.d) === "bad").length >= 3;
const sl = [...Array(7)].map((_, i) => sleepMin(addDaysB(t, -1 - i))).filter(x => x != null), C = sl.length >= 4 && sl.reduce((a, b) => a + b, 0) / sl.length < BRAIN.sleepAvgMin;
const why = []; if (A >= 3) why.push(A + " lifts dipped or got stuck"); if (B) why.push("3 bad check-ins"); if (C) why.push("short sleep this week"); if (D >= 3) why.push("the same weights feel harder");
return { n: why.length, why };
}
const BRAIN_SIG = {};
function brainDeload(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["dl:" + d] !== undefined) return C["dl:" + d];
let out = null; const ses = brainSessions();
if (ses.length && daysB(ses[0].d, d) >= 28) {
const trig = t => { const k = t + ":" + ses.filter(s => s.d < t).length + ":" + bBias(); if (BRAIN_SIG[k] === undefined) BRAIN_SIG[k] = brainRamp(t) ? { n: 0, why: [] } : brainSignals(t); return BRAIN_SIG[k]; };
const days = [...new Set(ses.filter(s => s.d >= addDaysB(d, -62) && s.d <= d).map(s => s.d))];
if (!days.includes(d)) days.push(d);
let start = null, why = null;
days.sort().forEach(t => { if (daysB(ses[0].d, t) < 28) return; if ((!start || daysB(start, t) >= BRAIN.deloadGapDays) && trig(t).n >= 2) { start = t; why = trig(t).why; } });
if (start && daysB(start, d) <= 6) out = { start, why };
}
return (C["dl:" + d] = out);
}
function brainDay(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["d:" + d]) return C["d:" + d];
const ramp = brainRamp(d), flag = brainFlag(d), dl = ramp ? null : brainDeload(d);
return (C["d:" + d] = { d, ramp, flag, deload: dl, week: brainWeek(d) });
}
function brainWeek(d) { const s = brainSessions(); const f = s.length ? s[0].d : d; return Math.max(1, Math.floor(daysB(f <= d ? f : d, d) / 7) + 1); }
function brainSets(n, d) {
const D = brainDay(d);
if (D.ramp) return Math.max(1, Math.ceil(n * D.ramp.setPct));
if (D.deload) return Math.max(1, Math.ceil(n / 2));
if (D.flag.on) return n > 2 ? Math.max(2, n - 1) : n;
return n;
}
function brainRir(rirT, ex, d) {
const D = brainDay(d), heavy = bandOf(ex.r[0], ex.r[1]) === "HEAVY";
if (D.ramp) return rirT.map(() => D.ramp.rir);
if (D.deload) return rirT.map(() => 3);
if (D.flag.on) return rirT.map(r => Math.max(r, heavy ? 2 : 1));
if (D.week === 1) return rirT.map(() => 2);
return rirT;
}
function brainDayNote(d) {
const D = brainDay(d);
if (D.ramp) return "Coming back after " + D.ramp.gap + " days: " + Math.round(D.ramp.pct * 100) + "% of your old weights" + (D.ramp.setPct < 1 ? ", fewer sets" : "") + ", no failure.";
if (D.deload) return "Lighter week: " + D.deload.why.join(" and ") + ". Half the sets, same weights, 3 to 4 reps left.";
if (D.flag.low) return "Under 4 hours of sleep. A Trump Card or a rest day may be smarter today. Your call.";
if (D.flag.on) return (D.flag.sleep ? "Short sleep" : "Low energy") + ": one set less on each exercise, same weights, no failure.";
if (D.week === 1) return "Week 1: finding your weights. Stop with 2 to 3 reps left on every set.";
return "";
}
function brainExState(ex, hist, d) {
const bias = bBias(), ms = hist.map(h => measure(h, ex, bias)), acc = classify(ms);
const flagOf = x => brainFlag(x).on;
const foodFirst = x => { const ph = brainPhase(x); if (ph.mode !== "bulk") return false; const w = brainWeightAt(x); return w && w.rate != null && w.rate < 0 && w.rate14 != null && w.rate14 < 0; };
const pl = plateauScan(ex, ms.filter(m => m.d < d), flagOf, foodFirst);
let block = pl.block && d <= pl.block.end ? pl.block : null;
const lastKg = ms.length ? ms[ms.length - 1].kg : 0;
if (block && lastKg > 0 && (ex.step || 2.5) / (lastKg + barOf(ex)) > BRAIN.bigJump) { block = null; pl.block = null; pl.bigStep = true; }   // T12: small weights move by reps, not by a new rep range
return { ms, acc, pl, block };
}
function brainTarget(ex, hist, ctx) {
const d = ctx.d || (typeof today === "function" ? today() : "9999-12-31");
const n = ctx.sets || 3, step = ex.step || 2.5, bias = bBias();
const last0 = hist[hist.length - 1];
const bwOrTime = ex.eq === "bw" || ex.t;
const D = ctx.day || { flag: {}, week: 9 };
if (!hist.length) {
const seed = !bwOrTime && brainSeedFrom(ex, d, bias);
if (seed) { const hi = ex.r[1], w = Math.max(step, Math.floor((seed.e1 / (1 + (hi + 2 + bias) / 30) - barOf(ex)) / step) * step);
return { kg: w, reps: fitN([hi], n), sets: n, tag: "new", guess: true, brain: 1, reason: "First time. Worked out from your " + seed.name + ": try " + kgTxt(w) + " kg for about " + hi + " reps, 2 to 3 left in the tank." }; }
return smartTarget(ex, [], ctx);
}
if (bwOrTime || !(last0.sets[0] || {}).kg) return smartTarget(ex, hist, ctx);
const S0 = brainExState(ex, hist, d), all = S0.ms, acc = S0.acc, block = S0.block;
const lo = (block ? block.r : ex.r)[0], hi = (block ? block.r : ex.r)[1];
const rirT = ctx.rirT || rirTargets(ex, null, 99, n), last = all[all.length - 1];
if (D.ramp) {
const pre = all.filter(m => m.d <= D.ramp.from), ref = pre[pre.length - 1] || last;
const w = Math.max(step, Math.floor(ref.kg * D.ramp.pct / step) * step);
return { kg: w, reps: fitN(ref.sets.map(s => Math.max(lo, Math.min(hi, s.reps))), n), sets: n, tag: "back", brain: 1, e1: ref.e1, r: block ? block.r : null,
reason: "Back after " + D.ramp.gap + " days. " + Math.round(D.ramp.pct * 100) + "% of your " + kgTxt(ref.kg) + " kg. Stop with " + D.ramp.rir + " reps left." };
}
if (daysB(last0.d, d) >= 56) {
const w = Math.max(step, Math.floor(last.kg * .9 / step) * step);
return { kg: w, reps: fitN([hi], n), sets: n, tag: "back", brain: 1, e1: last.e1, r: block ? block.r : null, reason: "Not done for " + Math.round(daysB(last0.d, d) / 7) + " weeks. Start at " + kgTxt(w) + " kg and stop with 2 to 3 reps left." };
}
const ref = acc[acc.length - 1];
const note = last !== ref ? "Last time looked like a one-off " + (last.kind === "spike" ? "high" : "low") + " day, so this is based on " + niceD(ref.d) + ". " : "";
const lastTxt = note + "Last time " + kgTxt(ref.kg) + " kg × " + ref.sets.map(s => s.reps).join(", ") + ". ";
const kg = ref.kg, reps = ref.sets.map(s => s.reps), r = fitN(reps, n);
const tr = k => rirT[k] != null ? rirT[k] : rirT[rirT.length - 1];
const B0 = barOf(ex), predAt = (w, k) => predReps(ref.e1, w + B0, tr(k), bias);
const clampR = x => Math.max(lo, Math.min(hi, x));
const out = (k, rr, tag, why) => ({ kg: k, reps: fitN(rr, n), sets: n, tag, reason: (lastTxt + (typeof rangeNote === "string" ? rangeNote : "") + why).trim(), brain: 1, e1: ref.e1, r: block ? block.r : null });
const next = stepUp(kg, step), jump = (next - kg) / (kg + B0);
const pNext = ref.e1 ? predReps(ref.e1, next + B0, rirT[0] != null ? rirT[0] : 2, bias) : null;
const cap = jump > BRAIN.bigJump || (pNext != null && pNext < lo - 1) || (pNext == null && jump > BRAIN.bigJump / 2) ? hi + BRAIN.overshoot : hi;   // T12: build reps while the next weight is too far
const oneStep = D.week <= 2;   // T14.3: week 2 caps load increases at one step
const refBlock = S0.pl.block && ref.d >= S0.pl.block.start && ref.d <= S0.pl.block.end;
let rangeNote = "";
if (ref.e1 && (!!block !== !!refBlock)) {
const T = lo + 2, big = step / (kg + B0) > 0.2; let best = kg, bd = 99;
for (let w = Math.max(step, Math.floor(kg * (big ? 1 : .6) / step) * step); w <= kg * (big ? 1 : 1.4) + 1e-9; w = stepUp(w, step)) { const p = predAt(w, 0); if (p != null && p >= lo && Math.abs(p - T) < bd) { bd = Math.abs(p - T); best = w; } }
if (best === kg) rangeNote = block ? "Stuck for " + BRAIN.plateauExp + " sessions, so for 4 weeks this one moves to " + lo + " to " + hi + " reps. " : "The 4 weeks on new reps are done, back to " + lo + " to " + hi + ". ";
else return out(best, r.map((_, k) => clampR(predAt(best, k) || lo)), "reset", block
? "Stuck for " + BRAIN.plateauExp + " sessions, so for 4 weeks this one moves to " + lo + " to " + hi + " reps. New weight: " + kgTxt(best) + " kg."
: "The 4 weeks on new reps are done. Back to " + lo + " to " + hi + " reps at " + kgTxt(best) + " kg.");
}
if (ref.e1 && predAt(kg, 0) != null && predAt(kg, 0) < lo - 2) {
let w = stepDn(kg, step); while (w > step && predAt(w, 0) < lo) w = stepDn(w, step);
if ((kg - stepDn(kg, step)) / (kg + B0) > 0.2) return out(kg, r.map((_, k) => Math.max(1, predAt(kg, k))), "hold", "Heavy for the " + lo + " to " + hi + " range, but the next weight down is a big drop. Keep " + kgTxt(kg) + " kg and do what you can.");
return out(w, r.map((_, k) => clampR(predAt(w, k))), "down", "Too heavy for the " + lo + " to " + hi + " range. Go to " + kgTxt(w) + " kg.");
}
const half = m => brainFlag(m.d).on ? .5 : 1, w0 = half(ref);
if (ref.sets.some(s => s.gap * w0 <= BRAIN.hardGap)) {
const prev = acc[acc.length - 2], twice = prev && prev.kg === kg && prev.sets.some(s => s.gap * half(prev) <= BRAIN.hardGap);
if (twice) { const nk = stepDn(kg, step);
if ((kg - nk) / (kg + B0) > 0.2) return out(kg, r.map((x, k) => Math.max(1, Math.min(x, predAt(kg, k) || x))), "hold", "Harder than planned two times in a row. The next weight down is a big drop, so keep " + kgTxt(kg) + " kg and do a few reps less.");
return out(nk, r.map((_, k) => clampR(predAt(nk, k) || lo)), "down", "Harder than planned two times in a row. One step lighter: " + kgTxt(nk) + " kg."); }
if (bandOf(lo, hi) === "HEAVY") return out(kg, r, "hold", "That was harder than planned. Same weight, same reps. Aim to make it feel easier.");
}
if (ref.e1 && ref.sets.every(s => s.gap * w0 >= BRAIN.skipGap)) {
const want = clampR(Math.min(...reps)); let w = kg, t = next;
while (t <= kg * (1 + BRAIN.skipMaxPct) + 1e-9) { if (Math.round(30 * (ref.e1 / (t + B0) - 1) - corrRir(tr(0), bias)) >= want) w = t; if (oneStep) break; t = stepUp(t, step); }
if (w > kg) return out(w, r.map((_, k) => clampR(predAt(w, k))), "up", "Every set was much easier than planned. Jump to " + kgTxt(w) + " kg.");
}
const atTop = ref.sets.length >= Math.min(n, 2) && ref.sets.every(s => s.reps >= hi && s.gap >= BRAIN.loadUpGap);
const ev = S0.pl.events[S0.pl.events.length - 1];
const plNote = ev && ev.step === 2 && block ? " Stuck again: " + brainSwapTxt(ex) : "";
const foodNote = ev && ev.food && daysB(ev.d, d) < 21 ? " No progress lately and your weight is dropping: eat more before anything else changes." : "";
if (atTop) {
if (ref.e1) {
const p = r.map((_, k) => predAt(next, k));
if (p[0] >= lo - (jump <= BRAIN.bigJump ? 1 : 0)) return out(next, p.map(x => Math.max(lo - 1, Math.min(hi, x))), "up", "Every set hit the top. Go up to " + kgTxt(next) + " kg.");
if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot)) return out(next, p.map(x => Math.max(1, x)), "up", "Go up to " + kgTxt(next) + " kg. Fewer reps for a session or two, that is fine.");
} else if (ref.sets.every(s => s.reps >= hi + BRAIN.overshoot)) {
return out(next, fitN([lo], n), "up", "Go up to " + kgTxt(next) + " kg and start at " + lo + " reps.");
}
const t = r.map(x => Math.min(cap, x)), i = t.indexOf(Math.min(...t)); t[i] = Math.min(cap, t[i] + 1);
return out(kg, t, "reps", "The next weight is a " + Math.round(jump * 100) + "% jump, too big. Build to " + cap + " reps first.");
}
const t = r.slice(), i = t.indexOf(Math.min(...t));
t[i] = Math.min(cap, t[i] + 1);
for (let k = 0; k < t.length; k++) t[k] = Math.min(cap, Math.max(Math.min(lo, cap), t[k]));
const bigNote = cap > hi && Math.max(...t) >= hi - 1 ? " The next weight (" + kgTxt(next) + " kg) is a " + Math.round(jump * 100) + "% jump, so build past " + hi + " reps first, up to " + cap + "." : "";
return out(kg, t, "reps", "Same weight. Beat your weakest set by 1 rep." + bigNote + plNote + foodNote);
}
function brainTargetCtx(ex, hist, ctx) {
const t = brainTarget(ex, hist, ctx);
if (!t.brain) return t;
if (ctx.light) t.reason = "Light pump. Stop 2 to 3 reps short of failure. " + t.reason;
const dn = ctx.day ? brainDayNote(ctx.d) : "";
if (dn && t.tag !== "back") t.reason = dn + " " + t.reason;
return t;
}
function brainRepsAt(e1, kg, tRir, ex) { const p = predReps(e1, kg + barOf(ex), tRir, bBias()); return p == null ? null : Math.max(1, Math.min(BRAIN.maxPredReps, p)); }
function brainReplacements(exId, have) {
const ex = getEx(exId); if (!ex || typeof EXERCISES === "undefined") return [];
const F = (typeof FOCUS !== "undefined" && FOCUS) || {}, fa = F[exId] || [ex.m];
return EXERCISES.filter(o => o.id !== exId && (!have || have(o))).map(o => {
const fb = F[o.id] || [o.m]; let sc = 0;
if (fb[0] === fa[0]) sc += 10; fa.slice(1).forEach(m => { if (fb.includes(m)) sc += 2; });
if (o.kind === ex.kind) sc += 3; if (o.eq === ex.eq) sc += 1; if (o.eq === "bw" && ex.eq !== "bw") sc -= 4;
return { id: o.id, n: o.n, sc, ratio: ((BRAIN_RATIO[o.id] || []).find(x => x[0] === exId) || [0, .8])[1] };
}).filter(x => x.sc >= 10).sort((a, b) => b.sc - a.sc).slice(0, 3);
}
function brainSwapTxt(ex) { const r = brainReplacements(ex.id)[0]; return r ? "swap to " + r.n + " next block." : "try a different exercise for this muscle next block."; }
function brainQueue(from, n) {
const order = [], dm = typeof DAYMAP !== "undefined" ? DAYMAP : [];
for (let i = 0; i < 7; i++) if (dm[i]) order.push(dm[i]);
const wd = x => new Date(x + "T12:00:00").getDay(), out = []; if (!order.length) return out;
const all = brainSessions(), real = all.filter(s => s.dayKey && order.includes(s.dayKey) && s.d <= from);
const lastS = real[real.length - 1];
if (!lastS || daysB(lastS.d, from) > 6) { for (let i = 0; i < n; i++) out.push(dm[wd(addDaysB(from, i))] || null); return out; }
let idx = order.indexOf(lastS.dayKey), start = 0;
if (lastS.d === from) { out.push(lastS.dayKey); start = 1; }
const w0 = addDaysB(from, -wd(from));
let missed = 0; for (let x = w0; x < from; x = addDaysB(x, 1)) if (dm[wd(x)] && !all.some(s => s.d === x)) missed++;
for (let i = start; i < n; i++) {
const x = addDaysB(from, i), sameWeek = i < 7 - wd(from);
if (!dm[wd(x)] && !(missed >= 2 && sameWeek)) { out.push(null); continue; }   // the rest day stays rest unless 2+ days were missed this week
idx = (idx + 1) % order.length; out.push(order[idx]);
}
return out;
}
function brainWeights() { return (typeof weightList === "function" ? weightList() : []).filter(w => w.kg > 0); }
function brainTrend() {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C.trend) return C.trend;
const ws = brainWeights(), out = []; let t = null;
ws.forEach((w, i) => {
if (t == null) { t = w.kg; out.push({ d: w.d, kg: w.kg, trend: t }); return; }
if (Math.abs(w.kg - t) > BRAIN.wOutlier) { const nx = ws[i + 1]; if (!(nx && daysB(w.d, nx.d) === 1 && Math.abs(nx.kg - w.kg) < 1)) { out.push({ d: w.d, kg: w.kg, trend: t, skip: 1 }); return; } }
t = t + BRAIN.wAlpha * (w.kg - t); out.push({ d: w.d, kg: w.kg, trend: t });
});
return (C.trend = out);
}
function trendOn(tr, d) { let v = null; for (const x of tr) { if (x.d > d) break; v = x.trend; } return v; }
function brainWeightAt(d) {
const tr = brainTrend(); if (!tr.length || tr[0].d > addDaysB(d, -14)) return { trend: trendOn(tr, d), rate: null, rate14: null };
const now = trendOn(tr, d), b = trendOn(tr, addDaysB(d, -14)), c = tr[0].d <= addDaysB(d, -28) ? trendOn(tr, addDaysB(d, -28)) : null;
return { trend: now, rate: (now - b) / 2, rate14: c != null ? (b - c) / 2 : null };
}
function brainWaistRise(d) {
const w = typeof S !== "undefined" && S && S.waists ? Object.values(S.waists).sort((a, b) => a.d < b.d ? -1 : 1) : []; if (w.length < 2) return false;
const now = w.filter(x => x.d <= d).pop(), old = w.filter(x => x.d <= addDaysB(d, -28)).pop(); if (!now || !old) return false;
return (now.inch - old.inch) * 2.54 > 1.5;
}
function brainFood(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["fd:" + d]) return C["fd:" + d];
const tr = brainTrend(); if (!tr.length) return (C["fd:" + d] = { line: "Weigh in every morning and NitFit will track your trend.", kind: "none" });
const ph = brainPhase(d), p = brainProfile(), W = brainWeightAt(d);
if (W.rate == null) return (C["fd:" + d] = { line: "Trend weight " + W.trend.toFixed(1) + " kg. After two weeks of weigh-ins your weekly rate shows here.", kind: "none" });
let last = null; const first = tr[0].d;
for (let x = addDaysB(first, 21) > addDaysB(d, -60) ? addDaysB(first, 21) : addDaysB(d, -60); x <= d; x = addDaysB(x, 1)) {
if (last && daysB(last.d, x) < 14) continue;
const a = brainWeightAt(x), b = brainWeightAt(addDaysB(x, -7)); if (a.rate == null || b.rate == null) continue;
const phx = brainPhase(x), waist = brainWaistRise(x);
if (waist && phx.mode === "bulk" && a.rate >= phx.band[0]) last = { d: x, kind: "hold" };
else if (a.rate < phx.band[0] && b.rate < phx.band[0] && !(waist && phx.mode === "bulk")) last = { d: x, kind: "more" };
else if (a.rate > phx.band[1] && b.rate > phx.band[1]) last = { d: x, kind: "less" };
}
const rateTxt = (W.rate >= 0 ? "+" : "") + W.rate.toFixed(2) + " kg a week", aim = ph.mode === "keep" ? "holding steady" : (ph.mode === "bulk" ? "a bulk of " : "a cut of ") + Math.abs(ph.rate) + " kg a week";
const base = "Trend " + W.trend.toFixed(1) + " kg, " + rateTxt + ". You aim for " + aim + ".";
let res;
if (last && daysB(last.d, d) < 14) {
if (last.kind === "more") res = { kind: "more", line: base + " Eat more: add about 200 calories a day. For example " + p.foodMore.join(", or ") + "." };
else if (last.kind === "less") res = { kind: "less", line: base + " Ease off: about 150 calories less a day. For example " + p.foodLess.join(", or ") + "." };
else res = { kind: "hold", line: base + " Your waist went up more than 1.5 cm in 4 weeks. Hold food steady." };
} else {
const inBand = W.rate >= ph.band[0] && W.rate <= ph.band[1];
res = { kind: inBand ? "ok" : "watch", line: base + (inBand ? " On track." : " NitFit waits 2 weeks before it changes your food.") };
}
return (C["fd:" + d] = res);
}
const isHard = (rir, corrected) => rir == null || (corrected ? corrRir(rir, bBias()) : rir) <= BRAIN.hardRir;
function brainDayScore(d) {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C["sc:" + d] !== undefined) return C["sc:" + d];
const ses = brainAllSessions().filter(s => s.d === d); if (!ses.length) return (C["sc:" + d] = null);
const bias = bBias(), Q = BRAIN.score;
const items = []; ses.forEach(s => (s.items || []).forEach(it => items.push(it)));
const sets = []; ses.forEach(s => sessionSets(s.id).forEach(x => sets.push(x)));
const planN = {}; items.forEach(it => planN[it.ex] = (planN[it.ex] || 0) + (it.n || it.sets || 0));
const planEx = Object.keys(planN), main = id => (getEx(id) || {}).m;
const byEx = {}; sets.forEach(x => (byEx[x.exId] = byEx[x.exId] || []).push(x));
const swapFor = {}; planEx.filter(id => !byEx[id]).forEach(id => { const o = Object.keys(byEx).find(e => !planN[e] && !Object.values(swapFor).includes(e) && main(e) === main(id)); if (o) swapFor[id] = o; });
let hardDone = 0, hardPlan = 0, exDone = 0, extra = 0;
planEx.forEach(id => {
const got = (byEx[id] || byEx[swapFor[id]] || []).slice().sort((a, b) => a.idx - b.idx), n = planN[id];
hardPlan += n; if (got.length) exDone++;
got.forEach((x, k) => { if (k < n) { if (isHard(x.rir, true)) hardDone++; } else if (x.rir != null && x.rir <= 1) extra++; });
});
const planMus = new Set(planEx.map(main));
Object.keys(byEx).filter(id => !planN[id] && !Object.values(swapFor).includes(id)).forEach(id => { if (planMus.has(main(id))) byEx[id].forEach(x => { if (x.rir != null && x.rir <= 1) extra++; }); });
if (!planEx.length) { hardPlan = 18; hardDone = sets.filter(x => isHard(x.rir, true)).length; }
const setsPts = Q.sets * Math.min(1, hardPlan ? hardDone / hardPlan : 0);
const exPts = planEx.length ? Q.ex * exDone / planEx.length : Q.ex * Math.min(1, Object.keys(byEx).length / 6);
const effHit = sets.filter(x => x.rir == null || Math.abs(corrRir(x.rir, bias) - (x.tRir != null ? x.tRir : 2)) <= 1).length;
const effPts = sets.length ? Q.effort * effHit / sets.length : 0;
const PR = brainPrDays(); let prs = 0;
Object.keys(byEx).forEach(id => { if (PR[id] && PR[id].has(d)) prs++; });
const prPts = Math.min(Q.prMax, prs * Q.pr), xPts = Q.extra * Math.min(1, extra / Q.extraSets) * (setsPts / Q.sets);
const perfect = setsPts >= Q.sets && exPts >= Q.ex && effPts >= Q.effort && prPts >= Q.prMax && xPts >= Q.extra;
const total = Math.min(perfect ? 100 : 99, Math.round(setsPts + exPts + effPts + prPts + xPts));
return (C["sc:" + d] = { total, parts: { sets: setsPts, ex: exPts, effort: effPts, records: prPts, extra: xPts }, prs, hardDone, hardPlan, extra, exDone, exPlan: planEx.length });
}
function brainPrDays() {
brainCacheOk(); const C = BRAIN_CACHE.day; if (C.prDays) return C.prDays;
const bias = bBias(), out = {};
Object.keys((typeof S !== "undefined" && S && S.byEx) || {}).forEach(id => {
const ex = getEx(id); if (!ex || ex.eq === "bw") return;
const h = histFor(id); let maxE = 0, n = 0; const rb = {}, days = new Set();
h.forEach(x => {
if (n >= BRAIN.learning && x.sets.some(st => { const e = brainSetE1(st, bias).e1; return (e && e > maxE + 0.01) || (rb[st.kg] != null && st.reps > rb[st.kg]); })) days.add(x.d);
x.sets.forEach(st => { const e = brainSetE1(st, bias).e1; if (e) maxE = Math.max(maxE, e); rb[st.kg] = Math.max(rb[st.kg] || 0, st.reps); }); n++;
});
out[id] = days;
});
return (C.prDays = out);
}
const BRAIN_DROPS_MAX = 3;   // drops after one set (Nit: 35 > 27.5 > 22.5 > 17.5)
function brainDropPlan(sess) {
brainCacheOk(); const C = BRAIN_CACHE.day, k0 = "dp:" + sess.id + ":" + (sess.items || []).map(x => x.ex).join(","); if (C[k0]) return C[k0];
const D = brainDay(sess.d), ph = brainPhase(sess.d), weak = brainProfile().weak || [], hold = brainProfile().hold || [];
let out = [];
if (!D.deload && !D.ramp && !D.flag.on && ph.mode !== "cut") {   // T44.4: never on a cut, a deload, a comeback or a bad day
const ok = (sess.items || []).map((it, i) => {
const ex = getEx(it.ex); if (!ex || it.light) return null;
const r = it.r || ex.r, band = bandOf(r[0], r[1]);
if (band === "HEAVY" || !["machine", "cable", "db"].includes(ex.eq) || ex.m === "Neck" || hold.includes(ex.m) || ex.t) return null;   // T39.1, T44.5
if (!brainHist(it.ex, sess.id).length) return null;   // the very first time you do it, find the weight first (T31)
return { i, pri: weak.includes(ex.m) ? 0 : 1 };
}).filter(Boolean);
out = ok.filter(x => x.pri === 0).concat(ok.filter(x => x.pri === 1)).slice(0, 3).map(x => x.i).sort((a, b) => a - b);   // T44.3, T44.5: weak points first, 3 at most
}
return (C[k0] = out);
}
const brainSetCounts = x => !x.w && isHard(x.rir, false);
const brainStreakNeed = () => Math.max(1, brainProfile().trainDays - 1);
const BRAIN_MIN = { HEAVY: 3.5, MAIN: 2.5, SMALL: 1.75 };
function brainTrump(items, minutes, weak) {
const W = weak || ["Quads", "Hamstrings", "Calves", "Biceps", "Triceps"];
const info = it => { const ex = getEx(it.ex) || { m: "", r: [8, 12] }, r = it.r || ex.r; return { m: ex.m, band: bandOf(r[0], r[1]) }; };
const ranked = items.map(it => { const f = info(it); return { it, f, s: (W.includes(f.m) ? 2 : 1) / BRAIN_MIN[f.band] }; }).sort((a, b) => b.s - a.s);
const first = ranked.find(x => x.f.band === "HEAVY" && W.includes(x.f.m)) || ranked.find(x => x.f.band === "HEAVY") || ranked[0];
const out = []; let t = 3 + 1.5;   // back fix 3 min, one warm-up
const add = (x, sets) => { const cost = sets * BRAIN_MIN[x.f.band] * (out.length % 2 ? .6 : 1) + 1; if (t + cost > minutes) return; t += cost;
out.push(Object.assign({}, x.it, { sets, n: sets, ss: out.length ? "T" + Math.ceil(out.length / 2) : undefined, trump: 1, last: out.length ? "drop" : undefined })); };
if (first) add(first, 2);
ranked.filter(x => x !== first).forEach(x => add(x, 1));
return { items: out, minutes: Math.round(t) };
}
const APP_VERSION = "15.56";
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
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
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
case "session.started": if (!p.v2) break; S.sessions[e.id] = { id: e.id, d: e.d, startTs: e.ts, endTs: null, dayKey: p.dayKey, name: dayShort(p.name), full: p.name || "", items: p.items || [], seed: p.src === "seed" };   // 15.35: seed = the fake year S.bySession[e.id] = S.bySession[e.id] || []; break;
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
function histFor(exId, skipSid) {
const by = {}, ts = x => S.sessions[x.sid].startTs || "";
for (const id of S.byEx[exId] || []) { const st = S.sets[id]; if (!st || st.w || st.sessionId === skipSid || !S.sessions[st.sessionId]) continue; (by[st.sessionId] = by[st.sessionId] || []).push(st); }
return Object.keys(by).map(sid => ({ sid, d: S.sessions[sid].d, seed: !!S.sessions[sid].seed, sets: by[sid].sort((a, b) => a.idx - b.idx) })).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : ts(a) < ts(b) ? -1 : ts(a) > ts(b) ? 1 : a.sid < b.sid ? -1 : 1);   // 15.46: two workouts on one day stand in the order they were done
}
const sessionSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(x => x && !x.w);
const sessionAllSets = sid => (S.bySession[sid] || []).map(id => S.sets[id]).filter(Boolean);
const sessionsSorted = () => Object.values(S.sessions).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.startTs < b.startTs ? -1 : a.startTs > b.startTs ? 1 : a.id < b.id ? -1 : 1);
function activeSession() {
const open = sessionsSorted().filter(s => !s.endTs); if (!open.length) return null;
const s = open[open.length - 1]; return Date.now() - Date.parse(s.startTs) < 18 * 3600e3 ? s : null;
}
const weightList = () => Object.values(S.weights).sort((a, b) => a.d < b.d ? -1 : 1);
function programWeek(d) { if (typeof brainWeek === "function") return brainWeek(d); const n = Math.floor(daysBetween(PROGRAM_START, d) / 7) + 1; return Math.max(1, n); }
function setsFor(item, d) { if (item.fixed) return item.sets; const w = programWeek(d); return w <= 4 ? item.sets : (item.p5 || item.sets); }   // 15.32: week 1 is full sets at 2 to 3 reps left (T14), not 2 sets
function planFor(dayKey) { return S.program[dayKey] || (DAYS[dayKey] ? DAYS[dayKey].items : []); }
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
const rid = new Set(remote.map(o => o.id)), mine = EV.filter(e => e.d && e.d.slice(0, 7) === m && !rid.has(e.id) && !(e.p && e.p.src === "seed"));   // 15.29: the year of history made on the phone never goes to the backup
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
const ex = buildExport(); ex.events = ex.events.filter(e => !(e.p && e.p.src === "seed"));
if (!(await ghGet(path))) await ghPut(path, JSON.stringify(ex), null, "nitfit: monthly backup " + m);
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
async function nfFreshStart() {
if (KV.wipe1528) return;
const old = await idbDo("events", "readonly", s => s.getAll());
const drop = ["token", "dirty", "lastSync", "syncErr", "backupMonth"];
await idbDo("kv", "readwrite", s => { drop.forEach(k => s.delete(k)); if (old.length) s.put({ at: new Date().toISOString(), events: old }, "wipedEvents-1528"); });
drop.forEach(k => { delete KV[k]; });
await idbDo("events", "readwrite", s => { s.clear(); });
try { Object.keys(localStorage).filter(k => k.startsWith("nitfit:")).forEach(k => localStorage.removeItem(k)); } catch (_) {}
await idbDo("kv", "readwrite", s => { s.put(Date.now(), "wipe1528"); }); KV.wipe1528 = Date.now();
}
const NF_SEED_KG = { squat: [40, 65], leg_press: [80, 140], bulgarian: [8, 14], leg_ext: [30, 50], leg_curl: [25, 42.5], calf_standing: [40, 70],
good_morning: [20, 35], neck_flex: [2.5, 7.5], neck_side: [2.5, 5], inc_smith_press: [30, 50], flat_db_press: [14, 24], cable_fly_low: [7.5, 15],
preacher_curl: [8, 14], tri_overhead: [12.5, 25], incline_curl: [6, 12], tri_pushdown: [15, 30], face_pull: [12.5, 25], pullup: [8, 12],
pulldown: [40, 60], rope_pullover: [15, 27.5], cable_ohp_1arm: [7.5, 15], chest_sup_row: [14, 24], cable_lat_raise: [2.5, 7.5], rev_pec_deck: [20, 40],
y_raise: [2, 6], reverse_curl: [6, 10], rdl: [40, 70], hip_thrust: [40, 80], leg_press_high: [80, 140], abductor: [30, 55], calf_seated: [20, 40],
inc_db_press: [16, 26], mach_inc_press: [30, 50], mach_inc_fly: [25, 45], db_curl: [8, 14], skullcrusher: [8, 14], rope_hammer: [12.5, 22.5],
rope_pushdown: [15, 27.5], cable_row: [35, 55], db_lat_raise: [4, 10], bb_ohp: [25, 32.5], cable_curl: [12.5, 22.5] };
async function nfSeed() {
if (KV.seed1529) return;
{ await idbDo("kv", "readwrite", s => { s.put("skipped", "seed1529"); }); KV.seed1529 = "skipped"; return; }
const T = today(), all = await idbDo("events", "readonly", s => s.getAll());
if (all.some(e => e.type === "session.started" && e.d < T)) { await idbDo("kv", "readwrite", s => { s.put("skipped", "seed1529"); }); KV.seed1529 = "skipped"; return; }
let a = 20261221; const R = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const out = []; let n = 0; const nid = () => "sd" + (n++).toString(36).padStart(6, "0") + "x";
const tz = tzOff(), ev = (type, d, at, p) => { const e = { id: nid(), ts: at.toISOString(), tz, d, type, v: 1, dev: KV.dev, p: Object.assign(p, { src: "seed" }) }; out.push(e); return e; };
const at = (d, h, m) => { const q = d.split("-").map(Number); return new Date(q[0], q[1] - 1, q[2], h, m, Math.floor(R() * 60)); };
const N = 364, start = addDays(T, -N), brk = [[96, 104], [231, 237]];   // a week off in spring (sick), six days in winter
for (let i = 0; i < N; i++) {
const d = addDays(start, i), p = i / (N - 1), off = brk.some(([x, y]) => i >= x && i <= y);
if (R() < (off ? .45 : .86)) {
const kg = 58 + 3 * Math.pow(p, .9) + Math.sin(i / 9) * .25 + (R() - .5) * .6 - (off ? .4 : 0);
ev("weight.logged", d, at(d, 6, 20 + Math.floor(R() * 50)), { kg: Math.round(kg * 10) / 10 });
}
const dk = DAYMAP[dow(d)]; const last = i >= N - 3;   // the last few days are always trained, so this week reads as real
if (!dk || off || (!last && R() < .07)) continue;
const day = last ? .5 + R() * .5 : R(), short = day < .1, low = day < .28, easy = day > .9;
const items = DAYS[dk].items.map(it => Object.assign({}, it, { n: it.p5 && p > .55 ? it.p5 : it.sets }));
const evening = R() < .06, t0 = at(d, evening ? 18 : 7 + Math.floor(R() * 2), Math.floor(R() * 50));
const ses = ev("session.started", d, t0, { v2: 1, dayKey: dk, name: dayFull(dk), items: items.map(it => Object.assign({}, it)) });
let t = t0.getTime() + (5 + R() * 5) * 60000, done = 0;
const stopAt = short ? 2 + Math.floor(R() * 3) : 99;
items.forEach((it, ii) => {
if (ii >= stopAt || R() < (low ? .2 : .07)) return;                          // a skipped exercise, or a short day
const ex = EXMAP[it.ex] || {}, r = it.r || ex.r || [8, 12], kgR = NF_SEED_KG[it.ex] || [20, 30], bw = ex.eq === "bw";
const c = Math.pow(p, .75) + (R() - .5) * .03, tgt = kgR[0] + (kgR[1] - kgR[0]) * Math.max(0, Math.min(1, c));
const step = ex.eq === "db" ? 2 : 2.5;
let kg = bw ? 0 : Math.max(step, Math.floor(tgt / step) * step), base = bw ? Math.round(tgt) : r[0] + Math.round((tgt - kg) / step * (r[1] - r[0]));
if (low) base -= 1 + Math.floor(R() * 2);
if (!bw && low && R() < .25 && kg > step) { kg -= step; base += 2; }          // a light day
if (easy) base += 1;
let sets = it.n - (R() < (low ? .45 : .2) ? 1 : 0) - (low && R() < .15 ? 1 : 0) + (R() < .05 ? 1 : 0); sets = Math.max(1, sets);
const rest = (ex.rest || 90) * 1000;
for (let k = 0; k < sets; k++) {
let reps = base - Math.floor(k * .7) + (R() < .25 ? (R() < .5 ? -1 : 1) : 0);
reps = bw ? Math.max(3, reps) : Math.max(Math.max(1, r[0] - 2), Math.min(r[1] + 1, reps));
let rir = Math.round(3 - k * .8 + (R() - .5) * 1.6 + (low ? -.6 : 0) + (easy ? 1.2 : 0)); if (R() < .04) rir = 5 + Math.floor(R() * 2);
rir = Math.max(0, Math.min(6, rir));
t += rest * .7 + (30 + R() * 25) * 1000;
ev("set.logged", d, new Date(t), { sessionId: ses.id, exId: it.ex, item: ii, idx: k, kg, reps, p: 0, note: "", rir, tKg: kg, tReps: base, tRir: 2, q: "clean" });
done++;
}
t += (60 + R() * 90) * 1000;                                                    // walking to the next machine
});
if (!done) { out.splice(out.indexOf(ses), 1); continue; }
const end = new Date(t + (4 + R() * 5) * 60000);
ev("session.finished", d, end, { sessionId: ses.id, endTs: end.toISOString() });
}
await idbDo("events", "readwrite", s => { out.forEach(e => s.put(e)); });
await idbDo("kv", "readwrite", s => { s.put(Date.now(), "seed1529"); }); KV.seed1529 = Date.now();
}
async function coreBoot() {
IDB = await idbOpen(); await kvLoad();
await nfFreshStart();
await nfSeed();
if (!KV.dev) await kvSet("dev", "d" + Math.random().toString(36).slice(2, 8));
EV = await idbDo("events", "readonly", s => s.getAll()); EV.forEach(e => EVIDS.add(e.id)); rebuild();
if (!KV.plan3) nfPlan3();
}
function nfPlan3() {
Object.keys(S.program).forEach(k => addEvent("program.upserted", { dayKey: k, reset: true }));
Object.values(S.sessions).filter(x => x.d === today() && !x.endTs && !(S.bySession[x.id] || []).length && DAYS[x.dayKey])
.forEach(x => addEvent("session.edited", { sessionId: x.id, items: DAYS[x.dayKey].items.map(it => Object.assign({}, it, { n: it.sets })) }, x.d));
kvSet("plan3", Date.now());
}
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const ACT = {};
let TAB = "dashboard", PAGE = null, LOGI = null;
const SCROLL = {}, WARM = {}, PENDRIR = {}, DRAFT = {};
let STACK = [], INFOTAB = "Instructions", INFO_ID = null, TED = null, ENTRY_D = null;
const CALM2 = {};
const setOn = (k, def) => { const v = S.settings[k]; return v == null ? (def == null ? true : def) : v !== false; };
const numIn = v => { if (v == null) return null; const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const fmtKg = k => (Math.round(k * 100) / 100).toString();
const fmtClock = ms => { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60; return h + ":" + pad2(m) + ":" + pad2(t % 60); };
const isStandalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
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
let hapticEl = null, HAPTAP = 0;
function haptic() {
try {
if (navigator.vibrate) return navigator.vibrate(8);
if (Date.now() - HAPTAP < 250) return;   // his tap has just played one
if (!hapticEl) { hapticEl = document.createElement("label"); hapticEl.setAttribute("aria-hidden", "true"); hapticEl.style.cssText = "position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden"; hapticEl.className = "hp0"; hapticEl.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(hapticEl); }
hapticEl.click();
} catch (_) {}
}
function applyTheme() {
const t = (S && S.settings.theme) || "dark", r = t === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : t;
document.documentElement.dataset.theme = r;
try { localStorage.setItem("nitfit:theme", r); } catch (_) {}
const m = $('meta[name="theme-color"]'); if (m) m.content = r === "light" ? "#fbfbf9" : "#181818";
}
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
(function sheetDrag() {
let y0 = null, dy = 0;
document.addEventListener("touchstart", e => { if (!e.target.closest(".grab,.shd") || !$("#sheet").classList.contains("on")) return; y0 = e.touches[0].clientY; dy = 0; $("#sheet").style.transition = "none"; }, { passive: true });
document.addEventListener("touchmove", e => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); $("#sheet").style.transform = "translateY(" + dy + "px)"; }, { passive: true });
document.addEventListener("touchend", () => { if (y0 == null) return; y0 = null; const sh = $("#sheet"); sh.style.transition = ""; if (dy > 110) closeSheet(); else sh.style.transform = ""; });
})();
const dayKeyFor = d => DAYMAP[dow(d)];
const exFor = it => { const e = getEx(it.ex); return e ? Object.assign({}, e, it.r ? { r: it.r } : {}) : null; };
const tagsOf = id => TAGS[id] || ((S.exo[id] && S.exo[id].custom && S.exo[id].tags && S.exo[id].tags.length) ? S.exo[id].tags : [(getEx(id) || {}).m || "Other"]);
function itemsForDay(dk, d) { return planFor(dk).map(it => { const n = setsFor(it, d); return Object.assign({}, it, { n: d === today() && typeof brainSets === "function" ? brainSets(n, d) : n }); }); }   // 15.32: bad sleep, deload and comeback weeks change today's sets
function ssLabels(items) { const out = [], seen = {}; items.forEach(it => { if (!it.ss) { out.push(""); return; } seen[it.ss] = (seen[it.ss] || 0) + 1; out.push(it.ss + seen[it.ss]); }); return out; }
function partnerIndex(items, i) { const it = items[i]; if (!it || !it.ss) return -1; for (let j = 0; j < items.length; j++) if (j !== i && items[j].ss === it.ss) return j; return -1; }
function lastFinishedBefore(d) { const l = sessionsSorted().filter(s => s.endTs && s.d < d); return l.length ? l[l.length - 1] : null; }
const MPIC = ["Abs", "Adductors", "Biceps", "Calves", "Chest", "Forearms", "Front Delts", "Glutes", "Hamstrings", "Lats", "Lower Back", "Obliques", "Quads", "Rear Delts", "Side Delts", "Traps", "Triceps", "Upper Back"];
const mThumbSrc = m => m === "Neck" ? "pictures/muscles-small/Neck.webp" : MPIC.includes(m) ? "pictures/muscles-small/" + encodeURIComponent(m) + ".webp" : MPIC.includes(MPART[m]) ? "pictures/muscles-small/" + encodeURIComponent(MPART[m]) + ".webp" : "pictures/muscles-small/No%20muscle.webp";
const MPART = { "Upper Chest": "Chest", "Mid Chest": "Chest", "Lower Chest": "Chest", "Upper Abs": "Abs", "Lower Abs": "Abs", Abductors: "Glutes", "Outer Calf": "Calves", "Inner Calf": "Calves" };
const exThumbSrc = exId => exId === "neck_ext" ? "pictures/muscles-small/Neck%20back.webp" : /^neck_/.test(exId) ? "pictures/muscles-small/Neck.webp" : EXMAP[exId] ? "pictures/exercises-small/" + exId + ".webp" : mThumbSrc(tagsOf(exId)[0]);
function thumbFor(exId) { return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + exThumbSrc(exId) + '">'; }
function muscleThumb(m) { return '<img class="ti" loading="lazy" decoding="async" alt="" src="' + mThumbSrc(m) + '">'; }
function rirFor(ex, it, week, n) { const d = rirTargets(ex, it, week, n); if (it.rirs) for (let k = 0; k < n; k++) if (it.rirs[k] != null) d[k] = it.rirs[k]; return d; }
const START = { squat: 40, smith_squat: 30, leg_press: 60, leg_press_high: 50, bulgarian: 8, leg_ext: 25, leg_curl: 25, rdl: 40, good_morning: 20, hip_thrust: 40, abductor: 30, calf_standing: 30, calf_seated: 20, lunge: 8, neck_flex: 5, neck_side: 2.5,
inc_smith_press: 30, inc_db_press: 14, flat_db_press: 16, mach_inc_press: 30, mach_inc_fly: 25, cable_fly_low: 7.5, pec_deck: 25, flat_smith: 35, preacher_curl: 8, incline_curl: 7.5, db_curl: 10, rope_hammer: 15, cable_curl: 15, hammer_curl: 10,
tri_overhead: 15, tri_pushdown: 20, rope_pushdown: 17.5, skullcrusher: 8, reverse_curl: 6, wrist_curl: 8, pulldown: 40, pulldown_close: 40, rope_pullover: 15, chest_sup_row: 14, cable_row: 40, db_row: 18, straight_arm: 15, y_raise: 2.5, shrug: 16,
cable_ohp_1arm: 7.5, bb_ohp: 25, db_ohp: 12, cable_lat_raise: 5, db_lat_raise: 6, rev_pec_deck: 20, face_pull: 15, cable_crunch: 25 };
const TGT = {};
function rowsFor(sess, i) {
const it = sess.items[i], ex0 = exFor(it); if (!ex0) return null;
const key = sess.id + ":" + i + ":" + it.ex + ":" + it.n + ":" + (it.r || ex0.r).join("-");
const week = programWeek(sess.d), day = brainDay(sess.d);
if (!TGT[key]) {
const rt0 = brainRir(rirFor(ex0, it, week, it.n), ex0, sess.d);
const prev = lastFinishedBefore(sess.d), gap = prev ? daysBetween(prev.d, sess.d) : 0;
let b = brainTargetCtx(ex0, brainHist(it.ex, sess.id), { sets: it.n, gap, light: !!it.light, rirT: rt0, d: sess.d, day });
if (b.kg == null && ex0.eq !== "bw" && START[it.ex]) b = Object.assign({}, b, { kg: START[it.ex], guess: true, reason: (brainDayNote(sess.d) ? brainDayNote(sess.d) + " " : "") + "First time on this one. Start at " + fmtKg(START[it.ex]) + " kg" + (ex0.eq === "db" ? " in each hand" : "") + " and stop with 2 to 3 reps left. If that is clearly too light or too heavy, type what you really used and the next sets fix themselves." });
TGT[key] = b;
}
const base = TGT[key], ex = base.r ? Object.assign({}, ex0, { r: base.r }) : ex0;   // a 4-week rep range after a plateau (T18)
const rirT = brainRir(rirFor(ex, it, week, it.n), ex, sess.d), logged = loggedByIdx(sess, it.ex);
const live = liveRows(Object.assign({}, ex, { step: 0 }), base, logged, rirT);   // 15.34: weight changes inside a session come from the brain below, not the old fixed steps
if (!setOn("smart")) { live.rows.forEach(r => { if (!r.done) { r.kg = base.kg; r.adjusted = false; } }); live.events = []; }
if (it.rr) live.rows.forEach((r, k) => { if (it.rr[k]) { r.lo = it.rr[k][0]; r.hi = it.rr[k][1]; } });
const done = Object.values(logged).filter(x => x.reps > 0).sort((a, b) => a.idx - b.idx), ref = done[done.length - 1];
live.rows.forEach((r, k) => {
if (r.done) { const st = logged[k]; if (st && st.tReps != null) { r.reps = st.tReps; if (st.tKg != null) r.kg = st.tKg; } return; }
const D = DRAFT[sess.id + ":" + i + ":" + k] || {}, typed = ex.eq === "bw" ? null : numIn(D.kg), own = typed != null && typed > 0 && typed !== r.kg;
if (own) r.kg = typed;
let n = null;
if (ref) {
const extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2), refRir = ref.rir != null ? ref.rir : (rirT[ref.idx] != null ? rirT[ref.idx] : 2);
if (ex.eq === "bw" || !r.kg || !ref.kg) n = ref.reps + (refRir - r.rir) - extra;
else { const e = brainSetE1(Object.assign({}, ref, { rir: refRir }), null, ex); n = e.e1 ? brainRepsAt(e.e1, r.kg, r.rir, ex) - extra : (r.kg === ref.kg ? ref.reps - extra : null); }
} else if (own && base.e1) n = brainRepsAt(base.e1, r.kg, r.rir, ex);
else if (r.reps != null) n = r.reps;
if (n == null) n = own ? null : Math.round((r.lo + r.hi) / 2);
if (n == null) { r.reps = r.reps != null ? r.reps : r.lo; return; }
if (ref && ref.kg > 0 && ex.eq !== "bw" && !own && setOn("smart") && n > r.hi + 1) {
const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex), e = e0.e1 || e0.show, extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2), st = ex.step || 2.5;
let w = r.kg, steps = 0; if (e) while (steps < 2 && brainRepsAt(e, Math.round((w + st) * 100) / 100, r.rir, ex) - extra >= r.lo) { w = Math.round((w + st) * 100) / 100; steps++; }
if (w > r.kg) { if (!live.events.some(x => x.up)) live.events.push({ k: ref.idx, ts: ref.ts, up: 1, text: "Set " + (ref.idx + 1) + " was easier than planned, so the next sets go up to " + fmtKg(w) + " kg.", from: r.kg, to: w }); r.kg = w; r.adjusted = true; n = brainRepsAt(e, w, r.rir, ex) - extra; }
}
if (ref && ref.kg > 0 && ex.eq !== "bw" && n < r.lo - 1 && (own || setOn("smart"))) {
const e0 = brainSetE1(Object.assign({}, ref, { rir: ref.rir != null ? ref.rir : 2 }), null, ex), e = e0.e1 || e0.show, extra = Math.floor(Math.max(0, k - ref.idx - 1) / 2), st = ex.step || 2.5;
let w = r.kg; if (e) while (w - st >= st && brainRepsAt(e, w, r.rir, ex) - extra < r.lo) w = Math.round((w - st) * 100) / 100;
const nw = e ? brainRepsAt(e, w, r.rir, ex) - extra : null;
if (own) { if (w < r.kg && !live.events.some(x => x.own)) live.events.push({ k: ref.idx, ts: ref.ts, own: 1, text: "At " + fmtKg(r.kg) + " kg the next sets will be about " + Math.max(1, n) + " reps. To stay in " + r.lo + " to " + r.hi + ", use " + fmtKg(w) + " kg." }); }
else if (w < r.kg && nw != null) { if (!live.events.some(x => x.drop)) live.events.push({ k: ref.idx, ts: ref.ts, drop: 1, text: "Set " + (ref.idx + 1) + " was harder than planned, so the next sets drop to " + fmtKg(w) + " kg to stay in " + r.lo + " to " + r.hi + " reps.", from: r.kg, to: w }); r.kg = w; r.adjusted = true; n = nw; }
}
const topK = Math.max(r.hi, base.reps && base.reps[k] != null ? base.reps[k] : 0);   // a big next jump lets reps go past the top (T12)
r.reps = own ? Math.max(1, Math.min(BRAIN.maxPredReps, n)) : Math.max(ref ? Math.min(r.lo, n) : r.lo, Math.min(topK, n));   // 15.35: after a real set, show the honest number even if it is 1 under the range
if (own) r.own = 1;
});
if (sess.d === "2026-12-22") live.rows.forEach(r => { if (!r.done) { r.kg = null; r.reps = null; } });
return { ex, base, rirT, logged, rows: live.rows, events: live.events };
}
function loggedByIdx(sess, exId) { const out = {}; sessionSets(sess.id).filter(x => x.exId === exId).forEach(x => { out[x.idx] = x; }); return out; }
function warmLogged(sess, exId) { const out = {}; sessionAllSets(sess.id).filter(x => x.exId === exId && x.w).forEach(x => { out[x.idx] = x; }); return out; }
function blurAll() { const a = document.activeElement; if (a && a !== document.body && a.blur && !(a.closest && a.closest("#sheet"))) a.blur(); }
const PANE = {}; let PGEN = 1, TABSW = false, PWT = 0, PTOUCH = 0;
["touchstart", "touchmove", "touchend"].forEach(k => document.addEventListener(k, () => { PTOUCH = Date.now(); }, { passive: true }));
const paneOk = p => !!p && p.__gen === PGEN && p.__ev === EV.length && p.__day === today();
function paneOf(t) { let p = PANE[t]; if (!p) { p = document.createElement("div"); p.className = "scr tpane tpark"; p.__tab = t; PANE[t] = p; $("#main").after(p); bindCompact(p); } return p; }
function paneShow(t) {
const cur = $("#main"), old = cur.__tab; if (old === t) return cur; if (!old) { cur.__tab = t; PANE[t] = cur; cur.classList.add("tpane"); return cur; }
const p = paneOf(t); cur.__y = cur.scrollTop; cur.id = ""; cur.classList.add("tpark"); p.id = "main"; p.classList.remove("tpark"); if (p.__y != null) p.scrollTop = p.__y; return p;
}
const paneHTML = t => t === "dashboard" ? vDash4() : t === "workout" ? vWorkout5() : vProgress();
const vProgress = () => '<div class="n4"></div>';   // 15.55 (Nit): the Progress tab stays in the bar, its page is empty until the new design is picked
function paneFill(p, t) { p.innerHTML = paneHTML(t); p.dataset.tab = t; p.__gen = PGEN; p.__ev = EV.length; p.__day = today(); }
function paneWarm() {   // build the tabs he is not looking at, one at a time, only when nothing is going on
clearTimeout(PWT); PWT = setTimeout(function go() {
if (document.hidden || Date.now() - PTOUCH < 700 || SHEET || LG.run || document.body.classList.contains("ringing")) { PWT = setTimeout(go, 500); return; }
const t = ["workout", "levels", "dashboard"].find(x => x !== TAB && !paneOk(PANE[x]) && !(PANE[x] || {}).__bad); if (!t) return;
const now = TAB, cur = $("#main"), p = paneOf(t);
try { cur.id = ""; p.id = "main"; TAB = t; paneFill(p, t); } catch (e) { console.error(e); p.__gen = PGEN; p.__ev = -1; p.__bad = 1; } finally { TAB = now; p.id = ""; cur.id = "main"; }
PWT = setTimeout(go, 350);
}, 900);
}
function render() {
if (!TABSW) PGEN++; PGLOOK = !PAGE || LOOKPG.test(PAGE.kind);
clearWeekCache(); clearDayCache(); blurAll(); if (GP && !SHEET) gpClose();
if (!isStandalone() && !/dev/.test(location.search)) { $("#main").innerHTML = vInstall(); $("#tabs").hidden = true; return; }
const m = paneShow(TAB), keep = m.dataset.tab === TAB ? m.scrollTop : (SCROLL[TAB] || 0), ok = TABSW && paneOk(m);
m.classList.toggle("tseen", ok); if (!ok) { paneFill(m, TAB); m.scrollTop = keep; } ringAnim(m);   // a tab that was already there doesn't raise its bars again, like Apple's
m.__sc = null; edgeBind(m); paneWarm(); LASTY = m.scrollTop; ACC = 0; FOLDLOCK = Date.now() + 400; if (keep < 40) document.body.classList.remove("tsmall");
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
pg.innerHTML = K.startsWith("n4") ? vPage4(K) : K === "preview" ? vPreview(PAGE.dayKey) : K === "log" ? vLog() : K === "muscle" ? vMuscle(PAGE.m) : "";
pg.dataset.c = PGC[K] || "";
pg.classList.add("on"); $("#tabs").hidden = true; paintMini(); rsgBind(pg); ringAnim(pg); edgeBind(pg);
if (keepScroll) pg.scrollTop = y;
const on = $("#strip .st.on"); if (on) { const st = $("#strip"); st.scrollLeft = Math.max(0, on.offsetLeft - st.clientWidth / 2 + on.clientWidth / 2); }
if (K === "log" && setOn("keepAlive")) wakeOn();
}
const LOOKPG = /^n4(score|sets|ex|workouts|mon|scale|wgrp|lats|sdelts|m_\w+|h_.+)$|^wlog$/; let PGLOOK = true;
const homeSame = () => { const ok = PGLOOK && paneOk($("#main")) && $("#main").dataset.tab === TAB; PGLOOK = true; return ok; };
function openPage(p) { if (!LOOKPG.test(p.kind)) PGLOOK = false; if (PAGE) STACK.push(PAGE); else { SCROLL[TAB] = $("#main").scrollTop; $("#page").__slideAt = Date.now(); } PAGE = p; closeSheet(); $("#page").scrollTop = 0; renderPage(); }
ACT.pageBack = () => { PAGE = STACK.pop() || null; $("#page").scrollTop = 0; renderPage(); if (!PAGE && !homeSame()) { const y = $("#main").scrollTop; render(); $("#main").scrollTop = y; } };
const nav = (title, right) => '<div class="nav"><button class="back" data-a="pageBack">' + I.back + "</button><h3>" + esc(title) + "</h3>" + (right || '<span style="width:44px"></span>') + "</div>";
function vInstall() {
return '<div class="head"><div class="title">NitFit</div></div><div class="body-pad"><div class="card" style="padding:18px;margin-top:16px"><b>Open NitFit from its own icon.</b>'
+ '<ol class="ol" style="margin-top:10px"><li>Tap <b>Share</b> at the bottom of Safari.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>Open <b>NitFit</b> from the new icon.</li></ol></div></div>';
}
function head(title, eyebrow, icons) {
return '<div class="head">' + (eyebrow ? '<div class="eyebrow">' + esc(eyebrow) + "</div>" : "") + '<div class="trow"><div class="title">' + esc(title) + '</div><div class="icons">' + (icons || "") + "</div></div>";
}
let WSC = {};
function clearWeekCache() { WSC = {}; }
const DRC = {};
function clearDayCache() { for (const k in DRC) delete DRC[k]; }
function ringSvg(size, stroke, frac, color) {
const r = (size - stroke) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--chip)" stroke-width="' + stroke + '"/>'
+ '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + " " + c.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + " " + size / 2 + ')"/></svg>';
}
function ring(label, val, tgt, size, color, big) {
return '<div class="ring' + (big ? " bigr" : "") + '"><div class="rv">' + ringSvg(size, big ? 4 : 3.5, tgt ? val / tgt : 0, color) + "<div><b>" + val + "</b><small>" + Math.max(0, tgt - val) + " left</small></div></div>"
+ '<div class="rl">' + label + '</div><div class="rt">' + tgt + " target</div></div>";
}
let RINGT = 0;
function ringAnim(root) {
const list = (root || document).querySelectorAll("svg.dsv[data-f]");
if (!list.length) return;
let any = false;
list.forEach(sv => { if (sv.__ran) return; sv.__ran = 1; any = true;
const arc = sv.querySelector(".arc"), bg = sv.querySelector(".dbg"), c = arc && parseFloat(arc.getAttribute("stroke-dasharray"));
if (c) arc.style.strokeDashoffset = "calc(" + c + "px - " + (c - sv.dataset.off).toFixed(3) + "px * var(--rg))";
if (bg) bg.style.transform = "rotate(calc(" + sv.dataset.rot + "deg * var(--rg)))"; });
if (!any) return;
document.body.classList.add("ringing");
clearTimeout(RINGT); RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050);
const wait = root && root.__slideAt ? Math.max(0, 380 - (Date.now() - root.__slideAt)) : 0;
if (wait) { clearTimeout(RINGT); RINGT = setTimeout(() => document.body.classList.remove("ringing"), 1050 + wait); }
setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => {
list.forEach(sv => {
if (sv.__set) return; sv.__set = 1;
const arc = sv.querySelector(".arc"), bg = sv.querySelector(".dbg");
if (arc || bg) sv.style.setProperty("--rg", 1);
});
})), wait);
}
const PGC = { score: "sc", sets: "sets", exlist: "ex", workouts: "wo", allwo: "wo", wohabit: "wo", session: "wo",
scale: "bd", waist: "bd", wtrend: "bd", muscle: "bd", weighin: "hb", exercise: "str" };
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
let SPD = null;                                   // which day the score page is showing
const spDate = () => SPD || today();
function spGo(n) {
const d = addDays(spDate(), n);
if (d > today()) return;                        // never walk into a day that has not happened
SPD = d; renderPage();
}
let SPX = 0, SPY = 0;
document.addEventListener("touchstart", e => { if (!PAGE || PAGE.kind !== "score" || !e.touches[0]) return; SPX = e.touches[0].clientX; SPY = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchend", e => {
if (!PAGE || PAGE.kind !== "score" || !SPX || !e.changedTouches[0]) return;
const dx = e.changedTouches[0].clientX - SPX, dy = e.changedTouches[0].clientY - SPY;
SPX = 0;
if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * 0.7) return;
spGo(dx < 0 ? 1 : -1);
}, { passive: true });
const NRG = {};                                   // which range each page is on
const NRGD = { D: 1, W: 7, M: 30, Y: 365 };
const rngFrom = (k, def) => NRG[k] || def || "W";
const rangeDates = r => { const d = today(); return { from: addDays(d, -(NRGD[r] - 1)), to: d }; };
ACT.rngSet = el => {
const k = el.dataset.k, v = el.dataset.v; if (NRG[k] === v) return;
NRG[k] = v; haptic(); rsgPaint(el.closest(".rsg"), el); renderPage(true);
};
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
const npHead = (title, sub, right) => '<div class="nph"><div class="nphr"><button class="nbk press" data-a="pageBack" aria-label="Back">' + I.back + "</button>" + (right || "") + '</div><h1>' + esc(title) + "</h1>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>";
const npTotal = (label, value, unit, sub, blue) => '<div class="npt"><span>' + label + '</span><div class="nptv' + (blue === false ? "" : " bl") + '">' + value + (unit ? "<small>" + unit + "</small>" : "") + "</div>" + (sub ? "<em>" + sub + "</em>" : "") + "</div>";
const npH2 = t => '<h2 class="nph2">' + esc(t) + "</h2>";
const npRow = (act, extra, name, sub, right) => '<button class="nprw press" data-a="' + act + '"' + (extra || "") + '><div class="m"><b>' + esc(name) + "</b>" + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</div><em>" + right + "</em>" + I.chev + "</button>";
const npCard = inner => '<div class="npc">' + inner + "</div>";
function setsIn(from, to, filter) { return Object.values(S.sets).filter(x => !x.w && x.d >= from && x.d <= to && (!filter || filter(x))); }
function finSessions() { return sessionsSorted().filter(s => s.endTs && sessionSets(s.id).length); }
const SES_AWAY = 45 * 60000;
function sesTime(s) {
const t = sessionAllSets(s.id).map(x => Date.parse(x.ts)).filter(v => v > 0).sort((a, b) => a - b); let ms = 0;
for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] <= SES_AWAY) ms += t[i] - t[i - 1];
if (t.length) ms = Math.max(60000, ms);   // one set: a minute
const a = t.length ? new Date(t[0]).toISOString() : s.startTs; return { ms, a, b: t.length ? new Date(t[t.length - 1]).toISOString() : a };
}
const sesMins = s => Math.max(1, Math.round(sesTime(s).ms / 60000));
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
const npPad = () => '<div class="nppad"></div>';
let DEMO = /[?&]demo=1/.test(location.search);
const NF_DEMO = DEMO;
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
S.sets[id] = { id, d: x, ts: new Date(Date.parse(x + "T06:12:00.000Z") + S.bySession[sid].length * (mins - 6) / 26 * 60000).toISOString(), sessionId: sid, exId: it.ex, idx: s,
kg: kg ? Math.round((kg + s * 2.5) * 2) / 2 : 0,
reps: Math.max(4, Math.round(hi - s - dhash(id) * 2)), p: 0, note: "", rir: Math.min(5, Math.round(dhash(id + "r") * 1.8 + lazy * 3.6)), w: false, q: "clean" };
S.bySession[sid].push(id); (S.byEx[it.ex] = S.byEx[it.ex] || []).push(id);
}
});
if (!S.bySession[sid].length) { delete S.sessions[sid]; delete S.bySession[sid]; }
}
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
for (let back = WEEKS * 7; back >= 0; back--) {
const x = addDays(d, -back);
if (!back || dhash(x + "w") < 0.26) continue;
const kg = 63.4 + (WEEKS * 7 - back) / (WEEKS * 7) * 1.9 + (dhash(x + "n") - 0.5) * 0.7;
S.weights[x] = { id: "demo-w-" + x, d: x, kg: Math.round(kg * 10) / 10, bf: null, demo: 1 };
if (dow(x) === 6) S.waists[x] = { id: "demo-t-" + x, d: x, inch: Math.round((31.6 - (WEEKS * 7 - back) / (WEEKS * 7) * 0.9) * 10) / 10, demo: 1 };
}
}
let DC = null;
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
ACT.muscle = el => openPage({ kind: "muscle", m: el.dataset.m });
const dShort = d => +d.slice(8) + " " + MONTHS_LONG[+d.slice(5, 7) - 1].slice(0, 3);
function muscleSets(days, d) {
const from = addDays(d, -(days - 1)), out = {};
Object.values(S.sets).forEach(x => { if (x.w || x.d < from || x.d > d) return; tagsOf(x.exId).forEach((m, i) => { out[m] = (out[m] || 0) + (i === 0 ? 1 : 0.5); }); });
return out;
}
ACT.resume = () => { closeSheet(); closeDialog(); STACK = []; PAGE = { kind: "log" }; LOGI = null; renderPage(); };
const XP_PLUS = '<button class="ib xp-new" data-a="newExForm" aria-label="New exercise"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg></button>';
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
ACT.start = el => {
if (activeSession()) return ACT.resume();
const dk = el.dataset.day, d = today();
addEvent("session.started", { v2: 1, dayKey: dk, name: dayFull(dk), items: itemsForDay(dk, d) });
haptic(); closeSheet(); STACK = []; PAGE = { kind: "log" }; LOGI = -1; $("#page").scrollTop = 0; renderPage();
};
ACT.emptyWorkout = () => {
if (activeSession()) return ACT.resume();
addEvent("session.started", { v2: 1, dayKey: null, name: "Empty Workout", items: [] });
closeSheet(); STACK = []; PAGE = { kind: "log" }; LOGI = 0; renderPage(); ACT.addEx();
};
function fixDone(s, pre, n) { const done = S.fixDone[s.id] || []; return Array.from({ length: n }, (_, i) => done.includes(pre + i)); }
function exDone(s, i) { const it = s.items[i]; return Object.keys(loggedByIdx(s, it.ex)).length >= it.n; }
const tallThumb = id => thumbFor(id);
ACT.fix = el => {
const s = activeSession(); if (!s) return;
const done = (S.fixDone[s.id] || []).slice(), k = el.dataset.k, i = done.indexOf(k);
if (i >= 0) done.splice(i, 1); else done.push(k);
addEvent("fix.done", { sessionId: s.id, done }); haptic(); renderPage(true);
};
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
function nextToast(s, i, k) {
const R2 = rowsFor(s, i), nx = R2.rows.find(r => !r.done), ev = R2.events[R2.events.length - 1]; if (!nx) return;
const what = (nx.kg ? fmtKg(nx.kg) + " kg × " : "") + nx.reps + (nx.kg ? "" : " reps") + ", " + nx.rir + " left in the tank";
toast(ev && ev.k === k ? (ev.to > ev.from ? "Too easy. Next set: " : "Too hard. Next set: ") + what : "Next set: " + what);
}
document.addEventListener("change", e => {
const inp = e.target;
if (inp.id === "wIn") return saveWeight(inp.value);
if (inp.id === "entryDate") { if (inp.value) entrySheet(inp.value, ENTRY_K); return; }
if (inp.dataset && inp.dataset.hsel) { const k = inp.dataset.hsel, cur = (CALM2[k] || today().slice(0, 7)).split("-"); if (inp.dataset.part === "m") cur[1] = pad2(+inp.value); else cur[0] = inp.value; CALM2[k] = cur.join("-"); renderPage(true); return; }
});
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") e.target.blur(); });
ACT.q = el => { addEvent("set.q", { ref: el.dataset.id, q: el.dataset.v }); haptic(); renderPage(true); };
function editItems(fn) { const s = activeSession(), items = clone(s.items); fn(items); addEvent("session.edited", { sessionId: s.id, items }); }
ACT.addSet = el => { const i = +el.dataset.i; editItems(items => { items[i].n += 1; }); renderPage(true); };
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
ACT.ssWith = el => { PENDING.j = +el.dataset.j; applyOrAsk(); };
function applyEditTo(items, P) {
if (P.kind === "swap") items[P.i] = Object.assign({}, items[P.i], { ex: P.ex, r: null });
if (P.kind === "add") items.push({ ex: P.ex, sets: 3, n: 3 });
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
const optRow = (icon, title, sub, act, extra, cls) => '<button class="opt' + (cls ? " o-" + cls : "") + '" data-a="' + act + '"' + (extra || "") + '><span class="oi">' + icon + '</span><div class="m"><b>' + title + "</b>" + (sub ? "<span>" + sub + "</span>" : "") + "</div>" + (cls === "chev" ? I.chev : "") + "</button>";
ACT.minimize = () => { closeSheet(); PAGE = null; STACK = []; renderPage(); render(); };
const EQ_NAME = { bb: "Barbell", bw: "Body weight", cable: "Cable", db: "Dumbbells", machine: "Machine", plate: "Plate-loaded machine", smith: "Smith machine" };
const fmtRest = sec => sec >= 60 ? Math.floor(sec / 60) + " min" + (sec % 60 ? " " + sec % 60 + " s" : "") : sec + " s";
let REST = null, restIv = null, AC = null, wake = null;
const restLeft = () => { const t = Math.max(0, Math.ceil((REST.end - Date.now()) / 1000)); return Math.floor(t / 60) + ":" + pad2(t % 60); };
function ensureAudio() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (_) {} }
function stopRest() { REST = null; clearInterval(restIv); try { localStorage.removeItem("nitfit:rest"); } catch (_) {} paintRest(); if (!(activeSession() && setOn("keepAlive"))) wakeOff(); }
ACT.restSkip = () => { stopRest(); closeSheet(); };
async function wakeOn() { try { if ("wakeLock" in navigator && !wake) wake = await navigator.wakeLock.request("screen"); } catch (_) {} }
function wakeOff() { try { if (wake) wake.release(); } catch (_) {} wake = null; }
ACT.pickDay = () => openSheet("Which workout?", "", DAY_KEYS.map(k => '<button class="opt" data-a="preview" data-day="' + k + '"><div class="m"><b>' + esc(DAYS[k].name) + "</b><span>" + esc(DAYS[k].sub) + "</span></div>" + I.chev + "</button>").join(""));
function saveWeight(v) { const kg = numIn(v); if (kg == null) return; if (kg < 35 || kg > 150) return toast("Type it in kg"); addEvent("weight.logged", { kg: Math.round(kg * 10) / 10 }); haptic(); toast("Weight saved"); closeSheet(); render(); }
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
ACT.entryDel = el => { if (el.dataset.sure !== "1") { el.dataset.sure = "1"; el.classList.add("warn"); toast("Tap the bin again to delete"); return; } const d = ENTRY_D, x = ENTRY_K === "waist" ? S.waists[d] : S.weights[d]; if (x) addEvent("entity.deleted", { ref: x.id });
if (x && ENTRY_K !== "waist") EV.filter(e => e.type === "weight.logged" && e.d === d && e.id !== x.id).forEach(e => addEvent("entity.deleted", { ref: e.id }));   // 15.38: a weight that was edited is really gone, the older number no longer comes back
rebuild(); closeSheet(); toast("Deleted"); render(); if (PAGE) renderPage(true); };
ACT.saveW = () => saveWeight($("#wEdit").value);
const MEAS = [["armR", "Arm, relaxed"], ["armF", "Arm, flexed"], ["calf", "Calf"], ["neck", "Neck"], ["thigh", "Thigh"], ["chest", "Chest"]];
ACT.saveMeas = () => { gpClose(); const p = {}; MEAS.forEach(([k]) => { const v = numIn(GV["m:" + k]); if (v != null) p[k] = v; }); if (!Object.keys(p).length) return toast("Type at least one"); addEvent("measure.logged", p); closeSheet(); toast("Saved"); render(); };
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
ACT.tab = el => { const t = el.dataset.tab; SCROLL[TAB] = $("#main").scrollTop; if (t === TAB) { $("#main").scrollTo({ top: 0, behavior: "smooth" }); return; }
const bs = tabBtns(), from = bs.findIndex(b => b.classList.contains("on")), to = bs.indexOf(el), cen = b => b.offsetLeft + b.offsetWidth / 2;
TAB = t; if (!el._glass) haptic(); $$("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === TAB));
const fade = () => { TABSW = true; try { render(); } finally { TABSW = false; } };
if (el._glass) { fade(); return; }
if (to >= 0 && lgOk()) { LG.run = true; LG.rid = (LG.rid || 0) + 1; lgMsg({ t: "fly", from: from >= 0 ? from : to, to, id: LG.rid }); fade(); return; }
tabsPill(); requestAnimationFrame(() => setTimeout(fade, 0)); };
document.addEventListener("click", e => { const el = e.target.closest("[data-a]"); if (!el) return; const f = ACT[el.dataset.a]; if (f) { e.preventDefault(); f(el, e); } });
(fn => document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn())(() => {
$("#importIn").addEventListener("change", async e => { const f = e.target.files[0]; if (!f) return; try { const n = await importExport(JSON.parse(await f.text())); toast(n + " entries loaded"); render(); } catch (er) { toast(er.message || "Could not read that file"); } e.target.value = ""; });
});
let KP = null;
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
let NOTEK = null;
ACT.kpKey = el => {
if (!KP) return; const v = el.dataset.v; haptic();
if (KP.f === "rir") { if (v === "del" || v === ".") return; return ACT.kpRir({ dataset: { v: String(Math.min(6, +v)) } }); }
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
document.addEventListener("pointerdown", e => { if (GP && !e.target.closest("#kp") && !e.target.closest(".gfield") && !e.target.closest("[data-a=\"entrySave\"],[data-a=\"tSave\"],[data-a=\"saveMeas\"]")) gpClose(); }, true);
const pauseKey = s => "nitfit:pause:" + s.id;
function pauseOf(s) { try { return JSON.parse(localStorage.getItem(pauseKey(s)) || "null") || { at: null, total: 0 }; } catch (_) { return { at: null, total: 0 }; } }
function elapsed(s) { const P = pauseOf(s); return (P.at || Date.now()) - Date.parse(s.startTs) - (P.total || 0); }
ACT.pauseToggle = () => {
const s = activeSession(); if (!s) return; const P = pauseOf(s);
if (P.at) { P.total = (P.total || 0) + Date.now() - P.at; P.at = null; toast("Workout resumed"); } else { P.at = Date.now(); toast("Workout paused"); }
try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {}
closeSheet(); haptic(); if (PAGE) renderPage(true); else paintMini();
};
function closeDialog() { $("#dlg").classList.remove("on"); }
ACT.closeDialog = closeDialog;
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
ACT.setTog = el => { const k = el.dataset.k, cur = setOn(k, el.dataset.def === "1"); addEvent("settings.upserted", { [k]: !cur }); haptic(); if (k === "keepAlive" && cur) wakeOff(); renderPage(true); };
ACT.setVol = el => { addEvent("settings.upserted", { vol: +el.dataset.v }); if (+el.dataset.v) beep(); renderPage(true); };
function tip(id, title, text) {
try { if (localStorage.getItem("nitfit:tip:" + id)) return ""; } catch (_) {}
return '<div class="tipc"><b>' + I.info + title + "</b><p>" + text + '</p><button data-a="tipOff" data-id="' + id + '">Got it</button></div>';
}
ACT.tipOff = el => { try { localStorage.setItem("nitfit:tip:" + el.dataset.id, "1"); } catch (_) {} renderPage(true); };
fixGap(); addEventListener("resize", () => setTimeout(fixGap, 60)); addEventListener("orientationchange", () => setTimeout(fixGap, 300));
[50, 250, 700, 1500, 3000].forEach(t => setTimeout(fixGap, t));
document.documentElement.classList.add("barwait"); setTimeout(() => { fixGap(); requestAnimationFrame(() => { document.documentElement.classList.remove("barwait"); }); }, 320);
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
let LASTY = 0, ACC = 0, FOLDLOCK = 0;
function setFold(on) {
if (document.body.classList.contains("tsmall") === on) return;
document.body.classList.toggle("tsmall", on); FOLDLOCK = Date.now() + 280; ACC = 0;
}
function bindCompact(m) {
m.addEventListener("scroll", () => {
if (m.id !== "main") return; const y = m.scrollTop, max = m.scrollHeight - m.clientHeight, dy = y - LASTY; LASTY = y;
if (y <= 0 || y >= max - 1) { ACC = 0; if (y <= 0) setFold(false); return; }
if (y < 40) { ACC = 0; return setFold(false); }
if (Math.abs(dy) > 160) { ACC = 0; return; }
if ((ACC > 0) !== (dy > 0) && Math.abs(dy) < 4) return;
ACC = (ACC > 0) === (dy > 0) ? ACC + dy : dy;
if (Date.now() < FOLDLOCK) return;
if (ACC > 36 && y > 100) setFold(true); else if (ACC < -28) setFold(false);
}, { passive: true });
}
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
lensWarp(); tabsPill(true); lgInit();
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
addEventListener("pointerup", () => setTimeout(() => { if (!TABDRAG) glassReset(); }, 400), true);
document.addEventListener("visibilitychange", () => { TABDRAG = null; glassReset(); if (LG.run) { LG.run = false; lgMsg({ t: "stop" }); $("#tabs").classList.remove("lgon"); tabsPill(true); } });
cap.addEventListener("click", e => { if (TABEATCLICK) { e.stopPropagation(); e.preventDefault(); TABEATCLICK = false; } }, true);
window.addEventListener("resize", () => { lensBuild(); tabsPill(true); });
}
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
(function glassPress() {
const SEL = ".head .ib,.navr .ib,.b3home"; let cur = null;
const off = () => { if (cur) { const c = cur; cur = null; setTimeout(() => c.classList.remove("pr"), 90); } };
document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(SEL); if (!b || b.disabled) return; off(); cur = b; b.classList.add("pr"); }, true);
["pointerup", "pointercancel"].forEach(t => document.addEventListener(t, off, true));
document.addEventListener("pointermove", e => { if (cur && e.buttons && !cur.contains(document.elementFromPoint(e.clientX, e.clientY))) off(); }, true);
})();
const LG = { ok: false, ready: false, run: false, M: 16 };
function lgCore(post) {
const VS = "attribute vec2 a;varying vec2 vP;uniform vec2 uCan;void main(){vP=(a*.5+.5)*uCan;vP.y=uCan.y-vP.y;gl_Position=vec4(a,0.,1.);}";
const FS = "precision highp float;varying vec2 vP;uniform sampler2D tA,tB;uniform vec2 uCan,uBar;uniform vec4 uLens,uTint,uPill;" +
"uniform float uM,uMag,uRef,uBand,uRim,uDpr,uSh,uPA,uCA,uCh;" +
"void main(){vec2 q=vP-vec2(uM);vec2 dl=q-uLens.xy;float hw=uLens.z,hh=uLens.w;" +
"float sx=max(abs(dl.x)-(hw-hh),0.);vec2 e=vec2(sx*sign(dl.x),dl.y);float le=length(e);float d=le-hh;vec2 n=e/max(le,1e-3);" +
"float ins=clamp(.5-d*uDpr,0.,1.);vec4 outc=texture2D(tA,vP/uCan);" +
"float t=clamp(-d/(hh*.55),0.,1.);float k=(1.-t);k=k*k;" +
"vec2 src=uLens.xy+dl/uMag-n*k*uRef;vec4 con=texture2D(tB,(src+vec2(uM))/uCan);" +
"if(uCh>0.){vec2 o=n*k*uRef*uCh;vec4 cr=texture2D(tB,(src-o+vec2(uM))/uCan);vec4 cb=texture2D(tB,(src+o+vec2(uM))/uCan);con=vec4(cr.r,con.g,cb.b,max(max(cr.a,con.a),cb.a));}con*=uCA;" +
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
let SW = null;   // 15.31 testing only (?lgsoft): the same glass drawn by the processor when a browser has no WebGL
function init(c, soft) {
cv = c; gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
if (!gl && soft) { SW = cv.getContext("2d"); return; }
if (!gl) throw new Error("no webgl");
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link"); gl.useProgram(pr);
const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
const al = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
U = {}; ["tA", "tB", "uCan", "uBar", "uLens", "uTint", "uPill", "uM", "uMag", "uRef", "uBand", "uRim", "uDpr", "uSh", "uPA", "uCA", "uCh"].forEach(k => U[k] = gl.getUniformLocation(pr, k));
gl.uniform1i(U.tA, 0); gl.uniform1i(U.tB, 1);
}
function tex(img, t) {
if (SW) { const c = new OffscreenCanvas(img.width, img.height), x = c.getContext("2d"); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, img.width, img.height).data, f = new Float32Array(d.length);
for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; f[i] = d[i] / 255 * a; f[i + 1] = d[i + 1] / 255 * a; f[i + 2] = d[i + 2] / 255 * a; f[i + 3] = a; } return { w: img.width, h: img.height, f }; }
t = t || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
[gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR));
[gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)); return t;
}
function clr() { if (SW) SW.clearRect(0, 0, cv.width, cv.height); else { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
function softDraw(TX, P) {
const { cx, hw, hh, A } = P;
const W = cv.width, H = cv.height, img = SW.createImageData(W, H), o = img.data, dpr = D.dpr, M = D.M, CW = D.CW, CH = D.CH;
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const smp = (T, u, v, out) => { const X = u * T.w - .5, Y = v * T.h - .5, x0 = Math.floor(X), y0 = Math.floor(Y), fx = X - x0, fy = Y - y0;
for (let c = 0; c < 4; c++) out[c] = 0;
for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const xx = Math.max(0, Math.min(T.w - 1, x0 + i)), yy = Math.max(0, Math.min(T.h - 1, y0 + j)), w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy), k = (yy * T.w + xx) * 4;
for (let c = 0; c < 4; c++) out[c] += T.f[k + c] * w; } };
const t0 = D.tint, pc = D.pill, tint = [t0[0] * t0[3], t0[1] * t0[3], t0[2] * t0[3], t0[3] * A], pil = [pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]];
const PA = P.PA, mag = P.mag, ref = P.ref, bandK = P.band, rimK = P.rim, shK = P.sh, ca = P.ca, ch = P.ch, ly = D.H / 2, cr = [0, 0, 0, 0], cb = [0, 0, 0, 0];
const oc = [0, 0, 0, 0], cc = [0, 0, 0, 0], bx = D.W / 2, by = D.H / 2;
for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
const vx = (px + .5) / dpr, vy = (py + .5) / dpr, qx = vx - M, qy = vy - M, dx = qx - cx, dy = qy - ly;
const sx = Math.max(Math.abs(dx) - (hw - hh), 0), ex = sx * Math.sign(dx), ey = dy, le = Math.hypot(ex, ey), d = le - hh, nx = ex / Math.max(le, 1e-3), ny = ey / Math.max(le, 1e-3);
const ins = Math.max(0, Math.min(1, .5 - d * dpr)); smp(TX, vx / CW, vy / CH, oc);
const ds = Math.hypot(sx, dy - 3) - hh, sh = (1 - ins) * Math.exp(-Math.max(ds, 0) / 5) * .22 * shK;
let r = oc[0], g = oc[1], b = oc[2], a = oc[3] + sh * (1 - oc[3]);
if (ins > 0) {
const tt = Math.max(0, Math.min(1, -d / (hh * .55))), k = (1 - tt) * (1 - tt);
const sxp = cx + dx / mag - nx * k * ref + M, syp = ly + dy / mag - ny * k * ref + M; smp(TB, sxp / CW, syp / CH, cc);
if (ch > 0) { const ox = nx * k * ref * ch, oy = ny * k * ref * ch; smp(TB, (sxp - ox) / CW, (syp - oy) / CH, cr); smp(TB, (sxp + ox) / CW, (syp + oy) / CH, cb); cc[0] = cr[0]; cc[2] = cb[2]; cc[3] = Math.max(cr[3], cc[3], cb[3]); }
for (let c = 0; c < 4; c++) cc[c] *= ca;
const bsx = Math.max(Math.abs(qx - bx) - (bx - by), 0), bd = Math.hypot(bsx, qy - by) - by, tf = Math.max(0, Math.min(1, .5 + bd * dpr));
let c0 = pil[0] * PA, c1 = pil[1] * PA, c2 = pil[2] * PA, c3 = pil[3] * PA;
const t3 = tint[3] * tf; c0 = tint[0] * tf + c0 * (1 - t3); c1 = tint[1] * tf + c1 * (1 - t3); c2 = tint[2] * tf + c2 * (1 - t3); c3 = t3 + c3 * (1 - t3);
c0 = cc[0] + c0 * (1 - cc[3]); c1 = cc[1] + c1 * (1 - cc[3]); c2 = cc[2] + c2 * (1 - cc[3]); c3 = cc[3] + c3 * (1 - cc[3]);
const band = (1 - ss(1.2, 7, -d)) * ss(0, 1.2, -d) * ss(.45, .92, Math.abs(ny)) * bandK;
c0 *= 1 - band; c1 *= 1 - band; c2 *= 1 - band; c3 = c3 + band * (1 - c3);
const rim = (1 - ss(0, 1.6, -d)) * (.28 + .55 * Math.max(0, -.45 * nx - .89 * ny) + .3 * Math.max(0, .45 * nx + .89 * ny)) * rimK;
c0 = rim + c0 * (1 - rim); c1 = rim + c1 * (1 - rim); c2 = rim + c2 * (1 - rim); c3 = rim + c3 * (1 - rim);
r = c0 * ins + r * (1 - ins); g = c1 * ins + g * (1 - ins); b = c2 * ins + b * (1 - ins); a = c3 * ins + a * (1 - ins);
}
const i4 = (py * W + px) * 4; if (a > 0) { o[i4] = r / a * 255; o[i4 + 1] = g / a * 255; o[i4 + 2] = b / a * 255; o[i4 + 3] = a * 255; }
}
SW.putImageData(img, 0, 0);
}
function spring(key, target, k, z, dt) { const v = S[key + "v"], x = S[key], c = 2 * Math.sqrt(k) * z, a = -k * (x - target) - c * v; S[key + "v"] = v + a * dt; S[key] = x + S[key + "v"] * dt; }
function shape() {
const lens = { hw: D.tabW * (D.lw || .52), hh: D.H * (D.lh || .55) }, pill = { hw: D.tabW / 2, hh: D.pillH / 2 };
const p = Math.max(0, Math.min(1.15, S.s)), A = Math.max(0, Math.min(1, p)), sp = Math.abs(S.xv), q = S.q || 1;
const hw = (pill.hw + (lens.hw - pill.hw) * p) * q, hh = (pill.hh + (lens.hh - pill.hh) * p) * (q < 1 ? 1 + (1 - q) * .35 : 1 - (q - 1) * .25);
const cx = Math.max(hw - 6, Math.min(D.W - hw + 6, S.x));
const pa = D.paHi ? (t => 1 - t * t * (3 - 2 * t))(Math.max(0, Math.min(1, (A - D.paLo) / (D.paHi - D.paLo)))) : Math.max(0, 1 - A * 2.2);
return { cx, hw, hh, A, PA: pa, mag: 1 + (D.mag == null ? .16 : D.mag) * A, ref: (8 * A + Math.min(9, sp * .004)) * (D.refK || 1),
band: (D.light ? .15 : .42) * A, rim: Math.min(1, (D.rimLo ? Math.max(0, A - D.rimLo) / (1 - D.rimLo) : A) * 1.35) * (D.rimK || 1), sh: A * (D.shK || 1),
ca: D.dim ? 1 - D.dim * Math.max(0, Math.min(1, (1 - q) / .15)) : 1, ch: (D.chroma || 0) * A };
}
function draw() {
const P = shape(), TX = (S.end ? TR : TA)[S.on] || TA[0];
if (SW) return softDraw(TX, P);
gl.viewport(0, 0, cv.width, cv.height);
gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX);
gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TB);
gl.uniform2f(U.uCan, D.CW, D.CH); gl.uniform2f(U.uBar, D.W, D.H); gl.uniform1f(U.uM, D.M); gl.uniform1f(U.uDpr, D.dpr);
gl.uniform4f(U.uLens, P.cx, D.H / 2, P.hw, P.hh);
const t = D.tint, pc = D.pill; gl.uniform4f(U.uTint, t[0] * t[3], t[1] * t[3], t[2] * t[3], t[3] * P.A); gl.uniform4f(U.uPill, pc[0] * pc[3], pc[1] * pc[3], pc[2] * pc[3], pc[3]);
gl.uniform1f(U.uPA, P.PA); gl.uniform1f(U.uMag, P.mag); gl.uniform1f(U.uRef, P.ref);
gl.uniform1f(U.uBand, P.band); gl.uniform1f(U.uRim, P.rim); gl.uniform1f(U.uSh, P.sh); gl.uniform1f(U.uCA, P.ca); gl.uniform1f(U.uCh, P.ch);
gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
const LGM = { holdK: 520, flyK: 272, sK: 600, qK: 420, relaxK: 110, swell: .07, land: .85, vRef: 1600 };
function loop() {
if (!S) return; const tn = now(), DT = Math.min(.034, Math.max(.004, (tn - S.t) / 1000)) * (self.LGSLOW || 1); S.t = tn;
const nSub = Math.max(1, Math.ceil(DT / .004)), dt = DT / nSub;   // small steps, so the springs move the same at 60 and 120 frames a second
for (let i = 0; i < nSub && S; i++) if (step(dt)) return;
if (!S) return;
draw(); if (!shown) { shown = true; post({ t: "shown", id: S.id }); }
raf = RAF(loop);
}
function step(dt) {
const vn = Math.min(1, Math.abs(S.xv) / LGM.vRef), segW = D.tabW;
if (S.mode === "hold") { spring("x", S.tx, Math.abs(S.tx - S.x) > segW * .6 ? LGM.flyK : LGM.holdK, 1, dt); spring("s", 1, 500, .85, dt); spring("q", 1 + LGM.swell * vn, LGM.qK, 1, dt); }
else if (S.mode === "pop") { spring("s", 1, 500, .85, dt); spring("q", 1, LGM.qK, 1, dt); if (now() - S.pt > 170 / (self.LGSLOW || 1)) { S.mode = "end"; S.end = true; S.on = S.to; } }
else if (S.mode === "fly") {
spring("x", S.tx, LGM.flyK, 1, dt);
const d = Math.abs(S.x - S.tx), far = S.d0 >= segW * .35, u = 1 - d / Math.max(S.d0, 1);
spring("s", far ? Math.max(0, Math.min(1, (.9 - u) / .3)) : 0, LGM.sK, 1, dt);
spring("q", far && u > .88 ? LGM.land : 1 + LGM.swell * vn, LGM.qK, 1, dt);
if (d < .8 && Math.abs(S.xv) < 25) { S.mode = "end"; S.end = true; S.on = S.to; }
} else if (S.mode === "end") {
spring("x", S.tx, LGM.flyK, 1, dt); spring("s", -.02, LGM.sK, 1, dt); spring("q", 1, LGM.relaxK, 1, dt);
if (S.s <= .01 && Math.abs(S.q - 1) < .004 && Math.abs(S.qv) < .05 && Math.abs(S.x - S.tx) < .4) { S.s = 0; S.q = 1; S.x = S.tx; draw(); const id = S.id; S = null; post({ t: "done", id }); return true; }
}
return false;
}
function begin(x, on) {
if (!S) { S = { x, xv: 0, s: 0, sv: 0, q: 1, qv: 0, tx: x, mode: "hold", on: Math.max(0, on), to: on, end: false, t: now() }; shown = false; CAF(raf); raf = RAF(loop); }
else { S.mode = "hold"; S.end = false; }
}
return m => {
try {
if (m.t === "init") { init(m.cv, m.soft); return; }
if (m.t === "tex") {
D = m.d; if (cv.width !== D.pw || cv.height !== D.ph) { cv.width = D.pw; cv.height = D.ph; }
TA = m.A.map((b, i) => tex(b, TA[i])); TR = m.R.map((b, i) => tex(b, TR[i])); TB = tex(m.B, TB);
m.A.concat(m.R, [m.B]).forEach(b => b.close && b.close()); post({ t: "ready" }); return;
}
if (!D) return;
if (m.t === "down") { begin(m.from, m.on); if (m.re) S.on = Math.max(0, m.on); S.tx = m.x; if (S.id !== m.id) { S.id = m.id; shown = false; } }
else if (m.t === "move") { if (S && S.mode === "hold") S.tx = m.x; }
else if (m.t === "up") { if (S) { S.mode = "fly"; S.tx = D.centers[m.idx]; S.to = m.idx; S.d0 = Math.abs(S.x - S.tx); } }
else if (m.t === "fly") { begin(D.centers[m.from], m.from); S.mode = m.from === m.to ? "pop" : "fly"; S.pt = now(); S.tx = D.centers[m.to]; S.to = m.to; S.d0 = Math.abs(S.x - S.tx); if (S.id !== m.id) { S.id = m.id; shown = false; } }
else if (m.t === "clear") { if (!S) clr(); }
else if (m.t === "stop") { S = null; CAF(raf); clr(); }
else if (m.t === "slow") self.LGSLOW = m.v;
} catch (err) { post({ t: "error", e: String(err) }); }
};
}
function lgSig() { const cap = $("#tabs .tcap"); if (!cap) return ""; return tabBtns().map(b => { const i = b.querySelector(".tic"), l = b.querySelector(".tlb"); return [b.offsetLeft, b.offsetWidth, i.offsetTop, i.offsetLeft, l.offsetTop, l.offsetHeight].join(","); }).join("|") + "|" + cap.offsetWidth + "x" + cap.offsetHeight; }
function lgOk() { return !!LG.ready; }
function lgCheck() { if (!LG.ok || LG.run || !LG.ready || document.hidden || $("#tabs").hidden) return; if (lgSig() !== LG.sig) lgBuild(); }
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
if (window.ResizeObserver) new ResizeObserver(() => { if (!LG.run && cap.offsetWidth && (!LG.ready || lgSig() !== LG.sig)) lgBuild(); }).observe(cap);   // 15.53 speed: the bar goes away under every page; coming back at the same size it needs no new pictures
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
const LGS = { ok: false, ready: false, run: false, rid: 0, b: 0, M: 20, owner: null, sig: "", eat: 0, G: null };
const lgsBtns = seg => [...seg.querySelectorAll(":scope > button")];
const lgsDbg = t => { if (/[?&]lgdbg/.test(location.search)) document.title = "LG " + t; };   // testing only
function lgsMsg(m, tr) { if (LGS.w) LGS.w.postMessage(m, tr || []); else if (LGS.local) LGS.local(m); }
function lgsInit() {
if (LGS.cv) return LGS.ok;
const cv = document.createElement("canvas"); cv.className = "lgs"; cv.setAttribute("aria-hidden", "true"); LGS.cv = cv;
try {
let done = false;
if (cv.transferControlToOffscreen && typeof Worker === "function" && !/[?&]noworker/.test(location.search)) {
try {
const src = "self.LGSLOW=1;const h=(" + lgCore.toString() + ")(m=>postMessage(m));onmessage=e=>h(e.data);";
const w = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
const off = cv.transferControlToOffscreen(); w.onmessage = e => lgsOnMsg(e.data); w.onerror = e => { console.error(e); };
w.postMessage({ t: "init", cv: off, soft: /[?&]lgsoft/.test(location.search) }, [off]); LGS.w = w; done = true;
} catch (err) { console.error(err); }
}
if (!done) { const h = lgCore(m => setTimeout(() => lgsOnMsg(m), 0)); h({ t: "init", cv, soft: /[?&]lgsoft/.test(location.search) }); LGS.local = h; }
LGS.ok = true;
} catch (err) { console.error(err); LGS.ok = false; lgsDbg("initfail " + err); }
return LGS.ok;
}
function lgsOnMsg(m) {
const seg = LGS.owner;
lgsDbg(m.t + (m.e ? ":" + m.e : "") + " " + (LGS.w ? "w" : "p"));
if (m.t === "ready") { LGS.ready = true; LGS.key = LGS.nkey; if (seg) seg.classList.add("lgr"); }
else if (m.t === "shown") { if (LGS.run && m.id === LGS.rid && seg) seg.classList.add("lgon"); }
else if (m.t === "done") { if (m.id !== LGS.rid) return; lgsEnd(); }
else if (m.t === "error") { console.error("glass switch", m.e); LGS.ok = LGS.ready = false; lgsEnd(); if (seg) seg.classList.remove("lgr"); }
}
function lgsEnd() {
LGS.run = false; clearTimeout(LGS.safe); const seg = LGS.owner; if (seg) seg.classList.remove("lgon");
if (LGS.later) LGS.later(200);   // anything that moved while the glass was up gets drawn again
requestAnimationFrame(() => { if (!LGS.run) lgsMsg({ t: "clear" }); });
}
function lgsSig(seg) { return lgsBtns(seg).map(b => b.offsetLeft + "," + b.offsetWidth + "," + b.offsetTop + "," + b.textContent).join("|") + "|" + seg.offsetWidth + "x" + seg.offsetHeight; }
async function lgsBuild(seg) {
if (!seg || !lgsInit() || LGS.run) return;
const my = ++LGS.b; LGS.ready = false; if (LGS.owner && LGS.owner !== seg) LGS.owner.classList.remove("lgr", "lgon");
LGS.owner = seg; seg.classList.remove("lgr");
try { await document.fonts.ready; } catch (_) {}
if (my !== LGS.b || !seg.isConnected || LGS.run) return;
const M = LGS.M, W = seg.offsetWidth, H = seg.offsetHeight, btns = lgsBtns(seg), th = seg.querySelector(".n4-th");
if (!W || !H || !btns.length) return;
const cv = LGS.cv; if (cv.parentNode !== seg) seg.appendChild(cv);
cv.style.cssText = "left:" + -M + "px;top:" + -M + "px;width:" + (W + 2 * M) + "px;height:" + (H + 2 * M) + "px";
const cvr = cv.getBoundingClientRect(), sc = cvr.width / (W + 2 * M) || 1, cr = { left: cvr.left + M * sc, top: cvr.top + M * sc };
const dpr = Math.min(3, devicePixelRatio || 1), CW = W + 2 * M, CH = H + 2 * M;
const off = btns.find(b => !b.classList.contains("on")) || btns[0], txt = getComputedStyle(off).color || "#fff";
LGS.nkey = [lgsSig(seg), dpr, txt, getComputedStyle(seg).backgroundColor, th && getComputedStyle(th).backgroundColor, th && th.offsetHeight, getComputedStyle(off).font].join("~");
if (LGS.key === LGS.nkey) { LGS.centers = btns.map(b => b.offsetLeft + b.offsetWidth / 2); LGS.sig = lgsSig(seg); LGS.ready = true; seg.classList.add("lgr"); return; }
LGS.key = "";
const spots = btns.map(b => {
const rg = document.createRange(); rg.selectNodeContents(b); const r = rg.getBoundingClientRect(), cs = getComputedStyle(b);
return { x: (r.left + r.width / 2 - cr.left) / sc + M, y: (r.top + r.height / 2 - cr.top) / sc + M, t: b.textContent.trim(), fs: cs.fontSize, ff: cs.fontFamily, ls: cs.letterSpacing };
});
const draw = (mode, onIdx) => {   // 15.33: Apple's labels stay white everywhere; the picked one (and any inside the lens) is a little bolder
const c = document.createElement("canvas"); c.width = Math.round(CW * dpr); c.height = Math.round(CH * dpr);
const x = c.getContext("2d"); x.scale(dpr, dpr); x.textAlign = "center"; x.textBaseline = "alphabetic";
spots.forEach((p, i) => {
const bold = mode === "b" || i === onIdx;
x.font = (bold ? 600 : 500) + " " + p.fs + " " + p.ff; if ("letterSpacing" in x && p.ls && p.ls !== "normal") x.letterSpacing = p.ls;
x.fillStyle = txt;
const mt = x.measureText(p.t), A = mt.fontBoundingBoxAscent, D = mt.fontBoundingBoxDescent;
const base = A != null && D != null ? p.y + (A - D) / 2 : p.y + parseFloat(p.fs) * .35;
x.fillText(p.t, p.x, base);
});
return createImageBitmap(c);
};
const A = [], R = []; for (let i = 0; i < btns.length; i++) { A.push(await draw("a", i)); R.push(await draw("r", i)); }
const B = await draw("b", -1);
if (my !== LGS.b || !seg.isConnected || LGS.run) { A.concat(R, [B]).forEach(b => b.close && b.close()); return; }
const num = s => (String(s).match(/[\d.]+/g) || [0, 0, 0, 1]).map(Number), pv = num(th ? getComputedStyle(th).backgroundColor : "rgb(92,92,97)");
const d = { W, H, CW, CH, M, dpr, pw: Math.round(CW * dpr), ph: Math.round(CH * dpr), light: false,
tabW: btns[0].offsetWidth, pillH: th ? th.offsetHeight : H - 4,
lw: .595, lh: .595, refK: .55, mag: 0, rimK: .4, rimLo: .45, shK: .6, dim: .35, chroma: .12, paLo: .35, paHi: .85,
tint: (v => [v[0] / 255, v[1] / 255, v[2] / 255, .9])(num(getComputedStyle(seg).backgroundColor)), pill: [pv[0] / 255, pv[1] / 255, pv[2] / 255, pv.length > 3 ? pv[3] : 1],
centers: btns.map(b => b.offsetLeft + b.offsetWidth / 2) };
LGS.centers = d.centers; LGS.sig = lgsSig(seg);
lgsMsg({ t: "tex", d, A, R, B }, A.concat(R, [B]));
const sl = /[?&]lgslow=([\d.]+)/.exec(location.search); if (sl) lgsMsg({ t: "slow", v: +sl[1] });   // testing only: slow motion
}
function lgsAttach(seg) {
if (seg._lgs) return; seg._lgs = 1;
if (window.ResizeObserver) new ResizeObserver(() => { if (seg === LGS.owner && LGS.later) LGS.later(120); }).observe(seg);   // the switch changed size: draw the glass again
const scale = () => seg.getBoundingClientRect().width / seg.offsetWidth || 1;
const local = e => (e.clientX - seg.getBoundingClientRect().left) / scale();
const near = x => { let best = 0, d = 1e9; lgsBtns(seg).forEach((b, i) => { const k = Math.abs(b.offsetLeft + b.offsetWidth / 2 - x); if (k < d) { d = k; best = i; } }); return best; };
seg.addEventListener("pointerdown", e => {
if (e.button > 0 || LGS.G) return;
if (!LGS.ready || LGS.owner !== seg || lgsSig(seg) !== LGS.sig) { if (!LGS.run) lgsBuild(seg); return; }   // the plain switch answers this one
const on = Math.max(0, lgsBtns(seg).findIndex(b => b.classList.contains("on"))), x = local(e);
LGS.G = { id: e.pointerId, x0: e.clientX, x, hover: near(x), on };
try { seg.setPointerCapture(e.pointerId); } catch (_) {}
LGS.run = true; LGS.rid++; clearTimeout(LGS.safe);
lgsMsg({ t: "down", x, from: LGS.centers[on], on, re: 1, id: LGS.rid }); haptic();
});
seg.addEventListener("pointermove", e => {
const G = LGS.G; if (!G || G.id !== e.pointerId) return; G.x = local(e); lgsMsg({ t: "move", x: G.x });
const h = near(G.x); if (h !== G.hover) { if (Math.abs(e.clientX - G.x0) > 6) haptic(); G.hover = h; }
e.preventDefault();
});
const end = e => {
const G = LGS.G; if (!G || G.id !== e.pointerId) return; LGS.G = null;
const cancel = e.type === "pointercancel", idx = cancel ? G.on : near(G.x), b = lgsBtns(seg)[idx];
LGS.eat = Date.now() + 450; lgsMsg({ t: "up", idx });
const rid = LGS.rid; LGS.safe = setTimeout(() => { if (LGS.run && LGS.rid === rid) { lgsMsg({ t: "stop" }); lgsEnd(); } }, 1600);
if (!cancel && idx !== G.on && b && ACT[b.dataset.a]) { try { ACT[b.dataset.a](b); } catch (err) { console.error(err); } }
};
seg.addEventListener("pointerup", end); seg.addEventListener("pointercancel", end);
seg.addEventListener("lostpointercapture", e => { if (LGS.G && LGS.G.id === e.pointerId) end({ type: "pointerup", pointerId: e.pointerId }); });
seg.addEventListener("click", e => { if (Date.now() < LGS.eat) { e.stopPropagation(); e.preventDefault(); } }, true);
}
function lgsScan() {
const pg = $("#page"), seg = pg && pg.classList.contains("on") ? pg.querySelector(".n4-seg") : null;
lgsDbg("scan " + !!seg); if (!seg) return; lgsAttach(seg);
if (!LGS.run && (LGS.owner !== seg || !LGS.ready || lgsSig(seg) !== LGS.sig)) lgsBuild(seg);
}
(function lgsBoot() {
const pg = document.getElementById("page"); if (!pg) return setTimeout(lgsBoot, 300);
let q = 0; const later = LGS.later = ms => { clearTimeout(q); q = setTimeout(lgsScan, ms); };
new MutationObserver(() => later(LGS.key ? 60 : 520)).observe(pg, { childList: true, attributes: true, attributeFilter: ["class"] });   // the first pictures are drawn when the page has stopped sliding
if (window.ResizeObserver) new ResizeObserver(() => later(120)).observe(pg);
addEventListener("resize", () => later(150));
new MutationObserver(() => { LGS.sig = ""; later(60); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
document.addEventListener("visibilitychange", () => { if (LGS.run || LGS.G) { LGS.G = null; lgsMsg({ t: "stop" }); lgsEnd(); } if (document.visibilityState === "visible") later(400); });
later(300);
})();
function bootDone() { const b = document.getElementById("nfboot"); if (!b) return; b.classList.add("go"); setTimeout(() => b.remove(), 300); }
setTimeout(bootDone, 6000);
const BOOT_AT = Date.now();
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => {
if (!e.data || e.data.t !== "nitfit-updated") return;
if (Date.now() - BOOT_AT < 8000 && !sessionStorage.getItem("nitfit:reloaded")) { sessionStorage.setItem("nitfit:reloaded", "1"); location.reload(); }
});   // never leave the spinner up, whatever happens
document.addEventListener("visibilitychange", async () => {
if (document.visibilityState !== "visible") return;
try {
if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
const t = await (await fetch("index.html?nfcheck=" + Date.now(), { cache: "no-store" })).text(), m = /app\.([0-9a-f]{10})\.js/.exec(t);
const cur = [...document.scripts].map(s => /app\.([0-9a-f]{10})\.js/.exec(s.src)).find(Boolean);
if (m && cur && m[1] !== cur[1] && !(typeof activeSession === "function" && activeSession())) location.reload();
} catch (_) {}
});
async function boot() {
try { await coreBoot(); } catch (e) { bootDone(); $("#main").innerHTML = '<div class="head"><div class="title">NitFit</div></div><p class="hint" style="padding:20px">NitFit could not open its storage. Close it and open it again.</p>'; return; }
applyTheme(); if (typeof n4boot === "function") n4boot(); render(); bindCompact($("#main")); tabsGlass();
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
const N4P = {
n4dash: {
c: "",
i: null,
h: '<div class="n4-dhead"><h1 class="n4-lt">Dashboard</h1><a class="n4-avatar" data-a="n4acct" aria-label="Profile">NI</a></div><div class="n4-dpad">' +
'<div class="n4-dg"><!--c:score-->' +
'<a class="n4-card n4-ring n4-k-score n4-w2" data-a="n4go" data-k="n4score"><b class="n4-ct">Training score</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>' +
'<div class="n4-rw"><div class="n4-rd">' +
'<svg class="dsv n4-k-score" data-f="0.80000" data-off="75.664" data-rot="274.170" width="108" height="108" viewBox="0 0 108 108"><circle cx="54" cy="54" r="43.50" fill="none" stroke="var(--trk)" stroke-width="21"/><circle class="arc" cx="54" cy="54" r="43.50" fill="none" stroke="var(--c)" stroke-width="21" stroke-linecap="round" stroke-dasharray="273.319" stroke-dashoffset="273.319" transform="rotate(-76.1700 54 54)" style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"/><g class="dbg" style="transform-origin:54px 54px;transition:transform .9s cubic-bezier(.25,.46,.2,1)"><g transform="translate(54 10.50) scale(1.105)"><g class="n4-pop"><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g></svg></div>' +
'<div class="n4-rm"><span>This week</span><b class="n4-cc">80<i>/100</i></b></div></div></a><!--/c--><!--c:sets-->' +
'<a class="n4-card n4-mini n4-k-sets" data-a="n4go" data-k="n4sets"><b class="n4-ct">Sets</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">This week</span><b class="n4-big n4-cc">119</b>' +
'<div class="n4-wk">' +
'<div class="n4-wp"><i><em style="height:64%"></em></i><i><em style="height:73%"></em></i><i><em style="height:82%"></em></i><i><em style="height:91%"></em></i><i><em style="height:68%"></em></i><i><em style="height:86%"></em></i><i><em style="height:77%"></em></i></div>' +
'<div class="n4-wx"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span class="n4-on">S</span><span>S</span></div></div></a><!--/c-->' +
'<!--c:ex--><a class="n4-card n4-mini n4-k-ex" data-a="n4go" data-k="n4ex"><b class="n4-ct">Exercises</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">This week</span><b class="n4-big n4-cc">37</b>' +
'<div class="n4-wk">' +
'<div class="n4-wp"><i><em style="height:91%"></em></i><i><em style="height:76%"></em></i><i><em style="height:76%"></em></i><i><em style="height:91%"></em></i><i><em style="height:76%"></em></i><i><em style="height:76%"></em></i><i><em style="height:76%"></em></i></div>' +
'<div class="n4-wx"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span class="n4-on">S</span><span>S</span></div></div></a><!--/c-->' +
'<!--c:weigh-->' +
'<a class="n4-card n4-row n4-wrow n4-k-weigh n4-w2" data-a="n4wlog"><span class="n4-wl"><b class="n4-ct">Morning weigh-in</b><span class="n4-wsub">@WSUB@</span></span><span class="n4-rv">@WRV@</span></a><!--/c-->' +
'<!--c:work-->' +
'<div class="n4-card n4-mini n4-ins n4-k-work n4-wkcard" data-a="n4wkcard"><b class="n4-ct">Workouts</b><span class="n4-chev" data-a="n4go" data-k="n4workouts">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>@WKCARD@</div><!--/c-->' +
'<!--c:weighin--><a class="n4-card n4-mini n4-ins n4-k-weigh" data-a="n4go" data-k="n4weighin"><b class="n4-ct">Weigh-in</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 5 weeks</span>' +
'<div class="n4-cal35"><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i><i class=""></i><i class=""></i><i class=""></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class=""></i><i class=""></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-dn"></i><i class="n4-y"></i><i class="n4-y"></i><i class="n4-dn"></i></div></a><!--/c-->' +
'<!--c:m-lats--><a class="n4-card n4-mini n4-ins n4-k-body" data-a="n4go" data-k="n4lats"><b class="n4-ct">Lats</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 7 days</span><img class="n4-bodyc" src="pictures/cards/lats.webp" alt=""><b class="n4-big n4-cc n4-lo">8<small>sets</small></b></a><!--/c-->' +
'<!--c:m-sidedelts--><a class="n4-card n4-mini n4-ins n4-k-body" data-a="n4go" data-k="n4sdelts"><b class="n4-ct">Side Delts</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 7 days</span><img class="n4-bodyc" src="pictures/cards/sidedelts.webp" alt=""><b class="n4-big n4-cc n4-lo">9<small>sets</small></b></a><!--/c-->' +
'<!--c:scale--><a class="n4-card n4-w2 n4-scw n4-k-scale" data-a="n4go" data-k="n4scale"><b class="n4-ct">Scale weight</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">Last 30 days</span>' +
'<div class="n4-scs"><div><span><i class="n4-dot"></i>Today</span><b class="n4-cc">65.3<small>kg</small></b></div>' +
'<div><span><i class="n4-dot n4-g"></i>Average</span><b>64.9<small>kg</small></b></div></div>' +
'<svg class="n4-scg" viewBox="0 0 318 188" preserveAspectRatio="none" width="100%" height="188"><defs><linearGradient id="n4scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1 L314.0 160 L4.0 160 Z" fill="url(#n4scf)"/><path d="M4.0 112.9 C5.8 112.3 11.1 109.3 14.7 108.8 C18.3 108.4 21.8 109.5 25.4 110.2 C28.9 110.9 32.5 112.5 36.1 112.9 C39.6 113.4 43.2 112.9 46.8 112.9 C50.3 112.9 53.9 113.5 57.4 112.9 C61.0 112.4 64.6 110.8 68.1 109.4 C71.7 108.0 75.3 105.9 78.8 104.7 C82.4 103.5 80.6 103.1 89.5 102.4 C98.4 101.6 123.4 101.2 132.3 100.0 C141.2 98.8 139.4 97.1 143.0 95.3 C146.5 93.5 146.5 91.6 153.7 89.4 C160.8 87.3 178.6 83.9 185.7 82.4 C192.9 80.8 192.9 80.8 196.4 80.0 C200.0 79.2 203.5 78.4 207.1 77.6 C210.7 76.9 214.2 76.3 217.8 75.3 C221.4 74.3 224.9 73.1 228.5 71.8 C232.0 70.4 235.6 68.0 239.2 67.1 C242.7 66.1 246.3 65.9 249.9 65.9 C253.4 65.9 257.0 67.3 260.6 67.1 C264.1 66.9 267.7 65.1 271.2 64.7 C274.8 64.3 278.4 65.1 281.9 64.7 C285.5 64.3 289.1 63.5 292.6 62.4 C296.2 61.2 299.7 58.6 303.3 57.6 C306.9 56.7 312.2 56.7 314.0 56.5" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.0 112.9 C5.8 111.6 11.1 104.7 14.7 104.7 C18.3 104.7 21.8 110.2 25.4 112.9 C28.9 115.7 32.5 121.2 36.1 121.2 C39.6 121.2 43.2 114.3 46.8 112.9 C50.3 111.6 53.9 117.1 57.4 112.9 C61.0 108.8 64.6 93.7 68.1 88.2 C71.7 82.7 75.3 80.0 78.8 80.0 C82.4 80.0 80.6 85.5 89.5 88.2 C98.4 91.0 123.4 96.5 132.3 96.5 C141.2 96.5 139.4 92.4 143.0 88.2 C146.5 84.1 146.5 75.9 153.7 71.8 C160.8 67.6 178.6 63.5 185.7 63.5 C192.9 63.5 192.9 71.8 196.4 71.8 C200.0 71.8 203.5 63.5 207.1 63.5 C210.7 63.5 214.2 70.4 217.8 71.8 C221.4 73.1 224.9 74.5 228.5 71.8 C232.0 69.0 235.6 56.7 239.2 55.3 C242.7 53.9 246.3 60.8 249.9 63.5 C253.4 66.3 257.0 73.1 260.6 71.8 C264.1 70.4 267.7 56.7 271.2 55.3 C274.8 53.9 278.4 63.5 281.9 63.5 C285.5 63.5 289.1 59.4 292.6 55.3 C296.2 51.2 299.7 40.2 303.3 38.8 C306.9 37.5 312.2 45.7 314.0 47.1" fill="none" stroke="var(--c)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="314.0" cy="56.5" r="3.6" fill="#8E8E93" stroke="#1C1C1E" stroke-width="2"/><circle cx="314.0" cy="47.1" r="4.6" fill="var(--c)" stroke="#1C1C1E" stroke-width="2"/><line x1="4.0" x2="4.0" y1="161.0" y2="169.0" stroke="rgba(235,235,245,.45)" stroke-width="1.6" stroke-linecap="round"/><circle cx="14.7" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="25.4" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="36.1" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="46.8" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="57.4" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="68.1" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="78.8" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="89.5" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="100.2" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="110.9" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="121.6" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="132.3" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="143.0" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="153.7" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><line x1="164.3" x2="164.3" y1="161.0" y2="169.0" stroke="rgba(235,235,245,.45)" stroke-width="1.6" stroke-linecap="round"/><circle cx="175.0" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="185.7" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="196.4" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="207.1" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="217.8" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="228.5" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="239.2" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="249.9" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="260.6" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="271.2" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="281.9" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="292.6" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><circle cx="303.3" cy="165.0" r=".9" fill="rgba(235,235,245,.32)"/><line x1="314.0" x2="314.0" y1="161.0" y2="169.0" stroke="rgba(235,235,245,.45)" stroke-width="1.6" stroke-linecap="round"/><text x="3.0" y="183" class="n4-sct">13 Nov</text><text x="164.3" y="183" class="n4-sct" text-anchor="middle">28 Nov</text><text x="315.0" y="183" class="n4-sct" text-anchor="end">12 Dec</text></svg></a><!--/c-->' +
'<!--end--></div></div>',
},
n4score: {
c: "",
i: null,
h: '<div class="n4-snav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<div class="n4-tt">@TITLE@</div><div class="n4-caps"><i data-a="n4cal" aria-label="Calendar">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M7.5 13h1M11.5 13h1M15.5 13h1M7.5 16.5h1M11.5 16.5h1" stroke-width="2"/></svg></i><i data-a="n4share" aria-label="Share">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M6 11H5.5A1.5 1.5 0 0 0 4 12.5v7A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H18"/></svg></i></div></div>' +
'<div class="n4-swk n4-k-score">@WEEK@</div><div id="n4day" class="n4-dayb"><div class="n4-sbig">@DIAL@</div><div class="n4-two n4-scw2 n4-k-score">' +
'<div><span class="n4-bl">Training score</span><b class="n4-bn n4-cc">@SCORE@/100</b></div></div><div class="n4-sg"><div class="n4-g2">' +
'<a class="n4-card n4-mini n4-k-sets" data-a="n4go" data-k="n4sets"><b class="n4-ct">Sets</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">@DAYW@</span><b class="n4-big n4-cc">@SETS@</b>@BODY@</a>' +
'<a class="n4-card n4-mini n4-k-ex" data-a="n4go" data-k="n4ex"><b class="n4-ct">Exercises</b><span class="n4-chev">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span><span class="n4-cs">@DAYW@</span><b class="n4-big n4-cc">@EXN@</b>@EXD@</a></div></div>' +
'<div class="n4-blk n4-kopen n4-k-move">@MOVE@</div><div class="n4-two">' +
'<div class="n4-k-steps"><span class="n4-bl">Steps</span><b class="n4-bn n4-q">@STEPS@</b></div>' +
'<div class="n4-k-dist"><span class="n4-bl">Distance</span><b class="n4-bn n4-q">@DIST@<i>KM</i></b></div></div><div class="n4-two n4-one n4-k-elev">' +
'<div><span class="n4-bl">Elevation gain</span><b class="n4-bn n4-q">@ELEV@<i>M</i></b></div></div><div style="height:40px"></div></div>',
},
n4sets: {
c: "",
i: {"unit":"sets","def_":"W","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
h: '<div class="n4-pg n4-glow n4-k-sets"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<h1>Sets</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
},
n4ex: {
c: "",
i: {"unit":"exercises","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
h: '<div class="n4-pg n4-glow n4-k-ex"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<h1>Exercises</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
},
n4workouts: {
c: "",
i: {"unit":"workouts","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
h: '<div class="n4-pg n4-glow n4-k-work"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<h1>Workouts</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
},
n4lats: {
c: "",
i: {"unit":"sets","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
h: '<div class="n4-pg n4-glow n4-k-body"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<h1>Lats</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
},
n4sdelts: {
c: "",
i: {"unit":"sets","ranges":{},"avgRanges":["M","6M","Y"],"below":"","def":"W"},
h: '<div class="n4-pg n4-glow n4-k-body"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<h1>Side Delts</h1><span class="n4-sp"></span></div><div id="app"></div></div>',
},
n4scale: {
c: "",
i: {"unit":"kg","ranges":{},"avgRanges":["W","M","6M","Y"],"below":"","rk":["W","M","6M","Y"],"def":"W"},
h: '<div class="n4-pg n4-glow n4-k-scale n4-scalepg"><div class="n4-nav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<h1>Scale weight</h1><a class="n4-circ" data-a="n4wlog" aria-label="Add weight">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></a></div>' +
'<div id="app"></div></div>',
},
n4weighin: {
c: "",
i: null,
h: '<div class="n4-pg n4-k-weigh n4-wipg"><div class="n4-snav"><a class="n4-circ" data-a="pageBack" aria-label="Back">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></a>' +
'<div class="n4-tt">Weigh-in</div></div><div id="n4wi"></div></div>',
},
};
const N4DAY = {"2026-10-01":{"f":0.811,"s":14,"x":[5,2,2,2,2,1],"t":"c","k":525,"kt":1390,"st":7786,"di":5.68,"el":25,"h":7,"m":38,"n":"Chest + Arms A"},
"2026-10-02":{"f":0.772,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":485,"kt":1326,"st":2488,"di":1.82,"el":20,"h":7,"m":51,"n":"Back + Shoulders A"},
"2026-10-03":{"f":0.832,"s":14,"x":[4,3,2,2,2,1],"t":"l","k":543,"kt":1352,"st":6170,"di":4.5,"el":38,"h":7,"m":64,"n":"Legs A"},
"2026-10-04":{"f":0.12,"s":0,"x":[],"t":"","k":222,"kt":1049,"st":2690,"di":1.96,"el":13,"h":0},
"2026-10-05":{"f":0.188,"s":0,"x":[],"t":"","k":125,"kt":978,"st":3222,"di":2.35,"el":15,"h":0},
"2026-10-06":{"f":0.763,"s":14,"x":[5,2,2,2,2,1],"t":"c","k":476,"kt":1343,"st":8027,"di":5.86,"el":28,"h":7,"m":40,"n":"Chest + Arms B"},
"2026-10-07":{"f":0.85,"s":14,"x":[3,3,3,2,2,1],"t":"b","k":394,"kt":1291,"st":3115,"di":2.27,"el":6,"h":7,"m":53,"n":"Back + Shoulders B"},
"2026-10-08":{"f":0.835,"s":13,"x":[3,2,2,2,2,2],"t":"l","k":520,"kt":1328,"st":7823,"di":5.71,"el":8,"h":7,"m":66,"n":"Legs B"},
"2026-10-09":{"f":0.318,"s":0,"x":[],"t":"","k":223,"kt":1017,"st":4971,"di":3.63,"el":30,"h":0},
"2026-10-10":{"f":0.871,"s":14,"x":[4,4,2,2,1,1],"t":"c","k":470,"kt":1362,"st":6819,"di":4.98,"el":38,"h":7,"m":42,"n":"Chest + Arms A"},
"2026-10-11":{"f":0.153,"s":0,"x":[],"t":"","k":252,"kt":1053,"st":1920,"di":1.4,"el":35,"h":0},
"2026-10-12":{"f":0.283,"s":0,"x":[],"t":"","k":265,"kt":1098,"st":4781,"di":3.49,"el":33,"h":0},
"2026-10-13":{"f":0.812,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":528,"kt":1311,"st":5550,"di":4.05,"el":8,"h":7,"m":55,"n":"Back + Shoulders A"},
"2026-10-14":{"f":0.871,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":456,"kt":1281,"st":7836,"di":5.72,"el":26,"h":7,"m":68,"n":"Legs A"},
"2026-10-15":{"f":0.858,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":469,"kt":1263,"st":5558,"di":4.06,"el":19,"h":7,"m":44,"n":"Chest + Arms B"},
"2026-10-16":{"f":0.167,"s":0,"x":[],"t":"","k":205,"kt":1050,"st":4476,"di":3.27,"el":35,"h":0},
"2026-10-17":{"f":0.776,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":500,"kt":1284,"st":5520,"di":4.03,"el":36,"h":7,"m":57,"n":"Back + Shoulders B"},
"2026-10-18":{"f":0.125,"s":0,"x":[],"t":"","k":121,"kt":950,"st":4999,"di":3.65,"el":16,"h":0},
"2026-10-19":{"f":0.274,"s":0,"x":[],"t":"","k":250,"kt":1058,"st":2340,"di":1.71,"el":14,"h":0},
"2026-10-20":{"f":0.746,"s":13,"x":[3,2,2,2,2,2],"t":"l","k":399,"kt":1234,"st":4642,"di":3.39,"el":20,"h":7,"m":70,"n":"Legs B"},
"2026-10-21":{"f":0.814,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":553,"kt":1425,"st":7332,"di":5.35,"el":6,"h":7,"m":46,"n":"Chest + Arms A"},
"2026-10-22":{"f":0.816,"s":14,"x":[3,3,2,2,2,2],"t":"b","k":443,"kt":1266,"st":5417,"di":3.95,"el":21,"h":7,"m":59,"n":"Back + Shoulders A"},
"2026-10-23":{"f":0.211,"s":0,"x":[],"t":"","k":171,"kt":972,"st":5440,"di":3.97,"el":32,"h":0},
"2026-10-24":{"f":0.305,"s":0,"x":[],"t":"","k":156,"kt":960,"st":4483,"di":3.27,"el":17,"h":0},
"2026-10-25":{"f":0.302,"s":0,"x":[],"t":"","k":178,"kt":1075,"st":1554,"di":1.13,"el":24,"h":0},
"2026-10-26":{"f":0.156,"s":0,"x":[],"t":"","k":238,"kt":1023,"st":1570,"di":1.15,"el":18,"h":0},
"2026-10-27":{"f":0.829,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":529,"kt":1373,"st":5356,"di":3.91,"el":12,"h":7,"m":72,"n":"Legs A"},
"2026-10-28":{"f":0.125,"s":0,"x":[],"t":"","k":181,"kt":1042,"st":4141,"di":3.02,"el":10,"h":0},
"2026-10-29":{"f":0.782,"s":14,"x":[5,3,3,1,1,1],"t":"c","k":518,"kt":1359,"st":6719,"di":4.9,"el":34,"h":7,"m":48,"n":"Chest + Arms B"},
"2026-10-30":{"f":0.245,"s":0,"x":[],"t":"","k":223,"kt":1117,"st":3651,"di":2.67,"el":13,"h":0},
"2026-10-31":{"f":0.21,"s":0,"x":[],"t":"","k":181,"kt":1003,"st":1876,"di":1.37,"el":35,"h":0},
"2026-11-01":{"f":0.831,"s":14,"x":[4,4,2,2,1,1],"t":"b","k":444,"kt":1317,"st":6046,"di":4.41,"el":21,"h":7,"m":61,"n":"Back + Shoulders B"},
"2026-11-02":{"f":0.224,"s":0,"x":[],"t":"","k":110,"kt":978,"st":1733,"di":1.27,"el":4,"h":0},
"2026-11-03":{"f":0.789,"s":15,"x":[4,3,2,2,2,1,1],"t":"l","k":497,"kt":1294,"st":4577,"di":3.34,"el":18,"h":7,"m":74,"n":"Legs B"},
"2026-11-04":{"f":0.76,"s":13,"x":[4,2,2,2,2,1],"t":"c","k":405,"kt":1256,"st":6264,"di":4.57,"el":19,"h":7,"m":50,"n":"Chest + Arms A"},
"2026-11-05":{"f":0.846,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":500,"kt":1355,"st":5821,"di":4.25,"el":8,"h":7,"m":63,"n":"Back + Shoulders A"},
"2026-11-06":{"f":0.863,"s":14,"x":[3,3,2,2,2,2],"t":"l","k":538,"kt":1389,"st":4030,"di":2.94,"el":25,"h":7,"m":39,"n":"Legs A"},
"2026-11-07":{"f":0.316,"s":0,"x":[],"t":"","k":254,"kt":1054,"st":4654,"di":3.4,"el":4,"h":0},
"2026-11-08":{"f":0.855,"s":15,"x":[4,3,2,2,2,1,1],"t":"c","k":397,"kt":1279,"st":3673,"di":2.68,"el":5,"h":7,"m":52,"n":"Chest + Arms B"},
"2026-11-09":{"f":0.862,"s":14,"x":[4,3,2,2,2,1],"t":"b","k":526,"kt":1331,"st":5803,"di":4.24,"el":27,"h":7,"m":65,"n":"Back + Shoulders B"},
"2026-11-10":{"f":0.85,"s":14,"x":[4,3,3,2,1,1],"t":"l","k":480,"kt":1284,"st":8218,"di":6,"el":22,"h":7,"m":41,"n":"Legs B"},
"2026-11-11":{"f":0.787,"s":14,"x":[3,3,3,2,2,1],"t":"c","k":528,"kt":1370,"st":8045,"di":5.87,"el":10,"h":7,"m":54,"n":"Chest + Arms A"},
"2026-11-12":{"f":0.816,"s":16,"x":[3,3,2,2,2,2,2],"t":"b","k":490,"kt":1344,"st":7307,"di":5.33,"el":18,"h":7,"m":67,"n":"Back + Shoulders A"},
"2026-11-13":{"f":0.8,"s":16,"x":[4,3,2,2,2,2,1],"t":"l","k":472,"kt":1262,"st":5314,"di":3.88,"el":24,"h":7,"m":43,"n":"Legs A"},
"2026-11-14":{"f":0.148,"s":0,"x":[],"t":"","k":189,"kt":1008,"st":2241,"di":1.64,"el":14,"h":0},
"2026-11-15":{"f":0.882,"s":16,"x":[4,3,2,2,2,2,1],"t":"c","k":553,"kt":1452,"st":7801,"di":5.69,"el":30,"h":7,"m":56,"n":"Chest + Arms B"},
"2026-11-16":{"f":0.78,"s":13,"x":[3,3,2,2,2,1],"t":"b","k":443,"kt":1285,"st":2643,"di":1.93,"el":31,"h":7,"m":69,"n":"Back + Shoulders B"},
"2026-11-17":{"f":0.849,"s":16,"x":[5,4,3,1,1,1,1],"t":"l","k":560,"kt":1416,"st":2864,"di":2.09,"el":24,"h":7,"m":45,"n":"Legs B"},
"2026-11-18":{"f":0.211,"s":0,"x":[],"t":"","k":134,"kt":1034,"st":4182,"di":3.05,"el":17,"h":0},
"2026-11-19":{"f":0.792,"s":16,"x":[4,4,2,2,2,1,1],"t":"c","k":483,"kt":1298,"st":5351,"di":3.91,"el":15,"h":7,"m":58,"n":"Chest + Arms A"},
"2026-11-20":{"f":0.258,"s":0,"x":[],"t":"","k":166,"kt":1012,"st":3925,"di":2.87,"el":12,"h":0},
"2026-11-21":{"f":0.778,"s":12,"x":[6,2,2,1,1],"t":"b","k":475,"kt":1275,"st":8118,"di":5.93,"el":35,"h":7,"m":71,"n":"Back + Shoulders A"},
"2026-11-22":{"f":0.828,"s":15,"x":[3,3,3,2,2,1,1],"t":"l","k":518,"kt":1405,"st":7368,"di":5.38,"el":18,"h":7,"m":47,"n":"Legs A"},
"2026-11-23":{"f":0.81,"s":14,"x":[4,3,3,2,1,1],"t":"c","k":448,"kt":1280,"st":2803,"di":2.05,"el":37,"h":7,"m":60,"n":"Chest + Arms B"},
"2026-11-24":{"f":0.838,"s":14,"x":[3,3,3,2,2,1],"t":"b","k":523,"kt":1389,"st":5638,"di":4.12,"el":31,"h":7,"m":73,"n":"Back + Shoulders B"},
"2026-11-25":{"f":0.852,"s":15,"x":[7,3,1,1,1,1,1],"t":"l","k":531,"kt":1384,"st":3270,"di":2.39,"el":22,"h":7,"m":49,"n":"Legs B"},
"2026-11-26":{"f":0.815,"s":15,"x":[3,3,2,2,2,2,1],"t":"c","k":394,"kt":1215,"st":8398,"di":6.13,"el":34,"h":7,"m":62,"n":"Chest + Arms A"},
"2026-11-27":{"f":0.826,"s":12,"x":[4,3,3,1,1],"t":"b","k":468,"kt":1269,"st":7581,"di":5.53,"el":11,"h":7,"m":38,"n":"Back + Shoulders A"},
"2026-11-28":{"f":0.215,"s":0,"x":[],"t":"","k":144,"kt":956,"st":5958,"di":4.35,"el":34,"h":0},
"2026-11-29":{"f":0.129,"s":0,"x":[],"t":"","k":183,"kt":1015,"st":4488,"di":3.28,"el":21,"h":0},
"2026-11-30":{"f":0.198,"s":0,"x":[],"t":"","k":192,"kt":990,"st":6474,"di":4.73,"el":11,"h":0},
"2026-12-01":{"f":0.172,"s":0,"x":[],"t":"","k":278,"kt":1135,"st":1766,"di":1.29,"el":27,"h":0},
"2026-12-02":{"f":0.713,"s":9,"x":[5,2,1,1],"t":"l","k":558,"kt":1371,"st":7461,"di":5.45,"el":24,"h":7,"m":51,"n":"Legs A"},
"2026-12-03":{"f":0.767,"s":12,"x":[4,3,3,1,1],"t":"c","k":516,"kt":1345,"st":5510,"di":4.02,"el":28,"h":7,"m":64,"n":"Chest + Arms B"},
"2026-12-04":{"f":0.889,"s":16,"x":[3,3,3,2,2,2,1],"t":"b","k":433,"kt":1313,"st":3896,"di":2.84,"el":16,"h":7,"m":40,"n":"Back + Shoulders B"},
"2026-12-05":{"f":0.287,"s":0,"x":[],"t":"","k":178,"kt":1024,"st":2398,"di":1.75,"el":6,"h":0},
"2026-12-06":{"f":0.859,"s":14,"x":[4,3,2,2,2,1],"t":"l","k":481,"kt":1355,"st":7749,"di":5.66,"el":22,"h":7,"m":53,"n":"Legs B"},
"2026-12-07":{"f":0.78,"s":16,"x":[4,3,3,3,3],"t":"l","k":444,"kt":1319,"st":4948,"di":3.61,"el":4,"h":7,"m":64,"n":"Legs A"},
"2026-12-08":{"f":0.85,"s":18,"x":[4,4,3,4,3],"t":"p","k":393,"kt":1276,"st":2748,"di":2.01,"el":13,"h":7,"m":58,"n":"Push A"},
"2026-12-09":{"f":0.91,"s":20,"x":[4,4,4,3,3,2],"t":"u","k":465,"kt":1363,"st":4012,"di":2.93,"el":15,"h":7,"m":61,"n":"Pull A"},
"2026-12-10":{"f":0.72,"s":15,"x":[4,3,3,2,3],"t":"l","k":469,"kt":1318,"st":8736,"di":6.38,"el":4,"h":7,"m":55,"n":"Legs B"},
"2026-12-11":{"f":0.86,"s":19,"x":[4,4,3,5,3],"t":"p","k":483,"kt":1350,"st":3238,"di":2.36,"el":34,"h":7,"m":60,"n":"Push B"},
"2026-12-12":{"f":0.88,"s":17,"x":[5,3,3,3,3],"t":"l","k":486,"kt":1312,"st":4218,"di":3.13,"el":24,"h":7,"m":62,"n":"Legs C"}};
const N4WT = {"2026-01-01":61.5,"2026-01-02":61.5,"2026-01-05":61.7,"2026-01-06":61.8,"2026-01-07":61.4,"2026-01-08":61.8,"2026-01-09":61.6,"2026-01-10":61.6,
"2026-01-12":61.8,"2026-01-14":61.9,"2026-01-15":61.6,"2026-01-17":61.6,"2026-01-18":61.8,"2026-01-19":61.6,"2026-01-20":61.6,"2026-01-21":62,
"2026-01-22":61.9,"2026-01-23":61.7,"2026-01-24":61.9,"2026-01-26":61.6,"2026-01-27":61.9,"2026-01-29":61.9,"2026-01-30":61.7,"2026-01-31":61.5,
"2026-02-02":61.6,"2026-02-04":61.6,"2026-02-06":61.3,"2026-02-08":61.6,"2026-02-09":61.3,"2026-02-10":61.7,"2026-02-11":61.7,"2026-02-12":61.7,
"2026-02-13":61.5,"2026-02-14":61.6,"2026-02-15":61.8,"2026-02-17":61.5,"2026-02-18":61.5,"2026-02-19":61.7,"2026-02-20":61.5,"2026-02-21":61.6,
"2026-02-22":61.7,"2026-02-24":61.8,"2026-02-25":62,"2026-02-26":61.8,"2026-02-27":61.7,"2026-02-28":62.1,"2026-03-01":62.1,"2026-03-02":62.1,
"2026-03-03":62.1,"2026-03-04":61.9,"2026-03-05":62,"2026-03-06":62.2,"2026-03-07":62.1,"2026-03-09":62.4,"2026-03-10":62.2,"2026-03-12":62.4,
"2026-03-13":62.2,"2026-03-15":62.2,"2026-03-17":62.4,"2026-03-18":62.4,"2026-03-19":62.5,"2026-03-20":62.2,"2026-03-21":62.1,"2026-03-22":62.2,
"2026-03-24":62.4,"2026-03-25":62.1,"2026-03-27":62.2,"2026-03-28":62.1,"2026-03-29":61.9,"2026-03-30":62,"2026-03-31":62.2,"2026-04-01":61.9,
"2026-04-03":62,"2026-04-04":62.1,"2026-04-05":62,"2026-04-06":62,"2026-04-07":62.2,"2026-04-08":62.3,"2026-04-09":62.3,"2026-04-10":61.9,
"2026-04-11":61.9,"2026-04-12":61.9,"2026-04-13":62.3,"2026-04-14":62,"2026-04-15":62.4,"2026-04-16":62,"2026-04-17":62.1,"2026-04-18":62.2,
"2026-04-21":62.5,"2026-04-22":62.6,"2026-04-23":62.6,"2026-04-24":62.6,"2026-04-25":62.7,"2026-04-26":62.7,"2026-04-27":62.8,"2026-04-30":62.7,
"2026-05-01":62.8,"2026-05-02":62.5,"2026-05-03":62.8,"2026-05-04":62.6,"2026-05-05":62.9,"2026-05-06":63,"2026-05-07":62.9,"2026-05-08":62.6,
"2026-05-09":62.9,"2026-05-10":62.8,"2026-05-11":62.9,"2026-05-12":62.9,"2026-05-13":62.9,"2026-05-14":62.9,"2026-05-15":62.6,"2026-05-16":62.7,
"2026-05-17":63,"2026-05-19":63,"2026-05-20":63,"2026-05-21":62.7,"2026-05-22":62.8,"2026-05-23":62.9,"2026-05-24":62.9,"2026-05-27":62.6,
"2026-05-28":62.7,"2026-05-29":62.4,"2026-05-30":62.4,"2026-05-31":62.8,"2026-06-02":62.7,"2026-06-05":62.7,"2026-06-06":62.6,"2026-06-07":62.8,
"2026-06-08":62.6,"2026-06-09":62.4,"2026-06-10":62.7,"2026-06-14":62.7,"2026-06-15":62.8,"2026-06-16":62.7,"2026-06-18":63,"2026-06-19":63,
"2026-06-20":63.1,"2026-06-21":62.8,"2026-06-22":63,"2026-06-23":63.1,"2026-06-24":63.3,"2026-06-25":63.3,"2026-06-26":63.3,"2026-06-27":63,
"2026-06-29":63.3,"2026-06-30":63.3,"2026-07-02":63.2,"2026-07-03":63.5,"2026-07-04":63.2,"2026-07-05":63.5,"2026-07-06":63.6,"2026-07-07":63.6,
"2026-07-12":63.5,"2026-07-13":63.4,"2026-07-15":63.2,"2026-07-16":63.4,"2026-07-18":63.4,"2026-07-19":63.2,"2026-07-20":63.1,"2026-07-21":63.2,
"2026-07-22":63,"2026-07-24":62.9,"2026-07-25":62.9,"2026-07-26":63,"2026-07-27":63.1,"2026-07-28":62.9,"2026-07-29":63.1,"2026-07-30":63.2,
"2026-07-31":62.9,"2026-08-01":63.1,"2026-08-02":63.2,"2026-08-03":63,"2026-08-04":63.4,"2026-08-05":63.2,"2026-08-07":63,"2026-08-08":63.5,
"2026-08-09":63.2,"2026-08-10":63.3,"2026-08-11":63.3,"2026-08-13":63.2,"2026-08-15":63.4,"2026-08-16":63.7,"2026-08-17":63.4,"2026-08-19":63.7,
"2026-08-21":63.5,"2026-08-23":63.8,"2026-08-24":63.9,"2026-08-25":63.7,"2026-08-26":64,"2026-08-27":64,"2026-08-28":64.1,"2026-08-29":64,
"2026-08-30":63.9,"2026-09-01":64.1,"2026-09-02":64.1,"2026-09-03":63.9,"2026-09-04":63.7,"2026-09-07":63.8,"2026-09-08":63.7,"2026-09-10":64,
"2026-09-11":63.7,"2026-09-12":63.9,"2026-09-13":63.9,"2026-09-14":63.6,"2026-09-15":63.7,"2026-09-16":63.8,"2026-09-17":63.8,"2026-09-18":63.9,
"2026-09-20":63.6,"2026-09-21":63.6,"2026-09-22":63.5,"2026-09-24":63.7,"2026-09-25":63.8,"2026-09-26":63.7,"2026-09-27":63.6,"2026-09-29":63.8,
"2026-09-30":63.5,"2026-10-01":63.6,"2026-10-02":63.8,"2026-10-03":64,"2026-10-04":64,"2026-10-05":63.6,"2026-10-07":63.9,"2026-10-08":64,
"2026-10-09":63.9,"2026-10-10":64,"2026-10-12":64.1,"2026-10-13":64,"2026-10-14":64.1,"2026-10-15":64.4,"2026-10-16":64.1,"2026-10-17":64.1,
"2026-10-18":64.4,"2026-10-19":64.3,"2026-10-21":64.2,"2026-10-22":64.3,"2026-10-23":64.4,"2026-10-24":64.5,"2026-10-25":64.6,"2026-10-26":64.2,
"2026-10-28":64.5,"2026-10-29":64.6,"2026-10-31":64.2,"2026-11-01":64.4,"2026-11-02":64.5,"2026-11-03":64.5,"2026-11-04":64.6,"2026-11-05":64.2,
"2026-11-06":64.4,"2026-11-08":64.5,"2026-11-09":64.3,"2026-11-10":64.2,"2026-11-11":64.4,"2026-11-12":64.3,"2026-11-13":64.5,"2026-11-14":64.6,
"2026-11-15":64.5,"2026-11-16":64.4,"2026-11-17":64.5,"2026-11-18":64.5,"2026-11-19":64.8,"2026-11-20":64.9,"2026-11-21":64.8,"2026-11-25":64.7,
"2026-11-26":64.8,"2026-11-27":65,"2026-11-30":65.1,"2026-12-01":65,"2026-12-02":65.1,"2026-12-03":65,"2026-12-04":65,"2026-12-05":65.2,
"2026-12-06":65.1,"2026-12-07":65,"2026-12-08":65.2,"2026-12-09":65.1,"2026-12-10":65.2,"2026-12-11":65.4,"2026-12-12":65.3};
const N4XH = {};
const N4RK = ["D", "W", "M", "6M", "Y"];
let N4STILL = false;   // 14.7: picking a bar redraws the graph without making it rise again
const N4ST = {};                                    // per page: { r: range, avg: on/off, pick: bar index }
const n4st = k => N4ST[k] || (N4ST[k] = { r: (N4P[k].i || {}).def || "W", avg: false, pick: null });
function n4fmt(v) { if (v == null) return ""; const p = (Math.round(v * 10) / 10).toString().split("."); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","); return p.join("."); }
const n4axis = v => v >= 1000 ? (v / 1000) + "k" : n4fmt(v);
function n4months(nm, mon) {
const T = typeof N4REAL === "string" ? N4REAL : N4TODAY, t = n4dt(T), y = t.getFullYear(), m = t.getMonth(), iso = (a, b) => { const d = new Date(a, b, 1, 12); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
const ms = [...Array(nm)].map((_, i) => iso(y, m - nm + 1 + i)), first = ms[0] + "-01", dim = k => new Date(+k.slice(0, 4), +k.slice(5), 0).getDate(), g = [], xs = [];
for (let w = n4add(first, -((n4dt(first).getDay() + 7 - mon) % 7)), left = []; w <= T; w = n4add(w, 7)) {
const ds = [...Array(7)].map((_, k) => n4add(w, k)).filter(d => d >= first), mid = n4add(w, 3); if (mid < first) { left = ds; continue; }
const mi = Math.min(nm - 1, Math.max(0, ms.indexOf(mid.slice(0, 7)) < 0 ? nm - 1 : ms.indexOf(mid.slice(0, 7)))), inM = mid.slice(0, 7) === ms[mi], day = inM ? +mid.slice(8) : dim(ms[mi]), j = Math.ceil(day / 7) - 1, d0 = (day - 1) % 7 + 1, k = Math.floor((dim(ms[mi]) - d0) / 7) + 1;
g.push(left.concat(ds)); xs.push((mi + (Math.min(j, k - 1) + .5) / k) / nm); left = [];
}
return { g, xs, ms, from: first, now: (nm - 1 + +T.slice(8) / dim(ms[nm - 1])) / nm, xl: ms.map((q, i) => ({ x: i / nm, t: N4MON[+q.slice(5) - 1][0] })), vl: [...Array(nm + 1)].map((_, i) => i / nm) };
}
const n4five = mo => ({ vl: [0, .2, .4, .6, .8, 1], xl: [0, 6, 12, 18, 24].map(i => ({ x: i / 30, t: String(n4dt(mo[i]).getDate()) })) });
const n4at = (r, i) => r.xs ? r.xs[i] : (i + .5) / r.bars.length;   // the middle of bar or point i, from 0 to 1
const n4can = r => !!(r.tips && r.kind === "bars" && r.bars.some(v => v));
function n4marks(r, i, avgOn) {
const n = r.bars.length, b0 = r.min || 0, top = r.max - b0, v = r.bars[i], x = (n4at(r, i) * 100).toFixed(3) + "%", y = u => Math.max(0, (u - b0) / top * 100).toFixed(3) + "%";
return '<i class="n4-sl" style="left:' + x + ";bottom:" + (r.line ? "0" : y(v)) + '"></i>'
+ (r.line ? '<i class="n4-sd" style="left:' + x + ";bottom:" + y(v) + '"></i>' : "")
+ (r.line && avgOn && r.av && r.av[i] ? '<i class="n4-sd n4-sa" style="left:' + x + ";bottom:" + y(r.av[i]) + '"></i>' : "");
}
function n4bars(r, avgOn, pick) {
const n = r.bars.length, b0 = r.min || 0, top = r.max - b0, bw = r.bw || .6;
let h = '<div class="n4-ch' + (avgOn ? " n4-avg" : "") + (pick != null ? " n4-gon" : "") + (N4STILL ? " n4-still" : "") + '"><div class="n4-pl' + (n4can(r) ? " n4-gl" : "") + '">';
r.ticks.forEach(t => { h += '<span class="n4-hl" style="bottom:' + ((t - b0) / top * 100) + '%"><b>' + n4axis(t) + "</b></span>"; });
(r.vl || []).forEach(x => { h += '<span class="n4-vl" style="left:' + (x * 100) + '%"></span>'; });
h += '<div class="n4-bars">';
if (r.line) h += n4line(r, n, b0, top, pick);
else if (r.dots) r.bars.forEach((v, i) => { if (!v) return; const lo = r.lo[i], hi = r.hi[i];
h += '<em data-i="' + i + '" class="n4-dot' + (i === pick ? " n4-sel" : "") + '" style="left:' + (n4at(r, i) * 100) + "%;bottom:calc(" + ((lo - b0) / top * 100) + "% - 4px);height:calc(" + ((hi - lo) / top * 100) + '% + 8px)"></em>'; });
else r.bars.forEach((v, i) => { if (!v) return; const w = bw / n * 100, l = n4at(r, i) * 100 - w / 2;
h += '<em data-i="' + i + '"' + (i === pick ? ' class="n4-sel"' : "") + ' style="left:' + l + "%;width:" + w + "%;height:" + Math.max(.6, (v - b0) / top * 100) + '%"></em>'; });
h += "</div>";
if (r.avg && !r.line) { const f = r.avg.from || 0, l = (n4at(r, f) - bw / n / 2) * 100;
h += '<span class="n4-av" style="bottom:' + ((r.avg.v - b0) / top * 100) + "%;left:" + l + '%"><b>' + r.avg.text + "</b></span>"; }
if (r.empty) h += '<div class="n4-empty">' + r.empty + "</div>";
h += '<div class="n4-mk">' + (pick != null && !avgOn ? n4marks(r, pick, false) : "") + "</div>";
h += '</div><div class="n4-xl">';
(r.xl || []).forEach(s => { h += '<span class="' + (s.c ? "n4-c" : "") + (s.on ? " n4-on" : "") + '" style="left:' + (s.x * 100) + '%">' + s.t + "</span>"; });
return h + "</div></div>";
}
function n4smooth(P) {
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
function n4line(r, n, b0, top, pick) {
const cy = r.cy, now = cy ? (r.now != null ? r.now : cy.to / n) * 1000 : 0, X = i => { const x = n4at(r, i) * 1000; return cy ? Math.min(x, now) : x; }, Y = v => (1 - (v - b0) / top) * 1000;
const P = [], A = [], at = []; r.bars.forEach((v, i) => { if (v) { P.push([X(i), Y(v)]); at.push(i); if (r.av) A.push([P[P.length - 1][0], Y(r.av[i])]); } });
if (cy && cy.v && (!at.length || at[0] > 0) && cy.pre) { const q = [X(0), Y(cy.pre)]; P.unshift(q); if (A.length) A.unshift([q[0], A[0][1]]); }
if (cy && cy.v && P.length && now - P[P.length - 1][0] > 1) { P.push([now, P[P.length - 1][1]]); if (A.length) A.push([now, A[A.length - 1][1]]); }
const one = P.length === 1; if (one) { const [x, y] = P[0]; P.unshift([Math.max(0, x - 70), y]); }   // 15.40: a single value is a short flat line
let h = '<div class="n4-lw n4-lm"><div>';
if (r.fill && at.length > 1) h += '<svg class="n4-lg n4-lf" viewBox="0 0 1000 1000" preserveAspectRatio="none"><defs><linearGradient id="n4lf" x1="0" y1="' + Math.min(...P.map(q => q[1])).toFixed(0) + '" x2="0" y2="1000" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="var(--c)" stop-opacity=".28"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' + n4smooth(P) + " L" + P[P.length - 1][0] + " 1000 L" + P[0][0] + ' 1000 Z"/></svg>';   // 15.38: soft fill under the line, like the graph in Apple's new Health app
h += '<svg class="n4-lg" viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(P) + '" vector-effect="non-scaling-stroke"/></svg></div></div>';
if (A.length === 1) { A[0][0] = 0; A.push([1000, A[0][1]]); }   // 15.37: one workout in the range still gets its Average line
if (A.length > 1) h += '<div class="n4-lgav"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="' + n4smooth(A) + '" vector-effect="non-scaling-stroke"/></svg></div>';
return h;
}
const n4pday = k => PAGE && PAGE.kind === k && PAGE.day && PAGE.day !== N4TODAY && N4P[k].i.dayR ? PAGE.day : null;   // 15.39: D for the day you came from
const n4rng = (k, st) => { const R = N4P[k].i.ranges, d = st.r === "D" && n4pday(k); if (d) return N4P[k].i.dayR(d); return (n4wsd() && R[st.r + "_m"]) || R[st.r]; };
function n4head(cfg, r, i, avgOn) {
let u = r.unit === undefined ? cfg.unit : r.unit, lbl = r.label, val = r.value; const f = r.fv || n4fmt;
if (i != null) { lbl = r.tips[i]; val = f(r.bars[i]); if (r.pu) u = r.pu;   // 14.5: Workouts bars are minutes (or hours), the heading counts workouts
}
if (r.ex) return n4exhead(r, i, u);
if (u === "workouts" || u === "exercises") { lbl = u[0].toUpperCase() + u.slice(1) + (lbl === "Total" || lbl === "Today" ? "" : ", " + lbl); u = ""; }   // 15.49 (Nit: "it's just too long"): the long word stands small above the number
if (val === "1" && u && /s$/.test(u)) u = u.slice(0, -1);
const la = avgOn && r.line && r.av ? r.av.filter(Boolean).pop() : 0;   // 15.48: with Average on, its number stands on the right in the colour of its line
if (la) return "<div class=\"n4-hd2 n4-hda\"><span>Average</span><b>" + f(i != null && r.av[i] ? r.av[i] : la) + (u ? "<small>" + u + "</small>" : "") + "</b></div><span>" + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b>";
const sd = i == null && r.side ? '<div class="n4-hd2"><span>' + r.side[0] + "</span><b>" + r.side[1] + "</b></div>" : "";   // 15.46: what the bars show, when that is not what is counted
return sd + "<span>" + lbl + "</span><b>" + val + (u ? "<small>" + u + "</small>" : "") + "</b>";
}
function n4exhead(r, i, u) {
const x = r.ex, j = i != null ? i : x.j != null ? x.j : r.bars.reduce((b, v, k) => v && (b < 0 || v > r.bars[b] || (v === r.bars[b] && x.sets[k].reps >= x.sets[b].reps)) ? k : b, -1), z = x.sets[j];
return (z && !x.bw ? '<div class="n4-hd2 n4-hxs' + ((n4fmt(z.kg) + z.reps).length > 5 ? " n4-hxl" : "") + '"><span>' + (i != null && x.by ? "This set" : "Best set") + "</span><b>" + n4fmt(z.kg) + "<small>kg</small><u>×</u>" + z.reps + "</b></div>" : "")
+ "<span>" + (i != null ? r.tips[i] : x.t) + "</span><b>" + (!z ? "0<small>" + u + "</small>" : x.bw ? z.reps + "<small>" + (z.reps === 1 ? "rep" : "reps") + "</small>" : n4fmt(z.kg) + "<small>kg</small>") + "</b>";
}
const n4pillT = (r, on, i) => { const v = on && r.ex && r.av ? (i != null ? r.av[i] : r.mean) : 0; return "Average" + (v ? "<em>" + n4fmt(v) + "<small>" + (r.ex.bw ? "reps" : "kg") + "</small></em>" : ""); };
function n4inner(k) {
const cfg = N4P[k].i, st = n4st(k), r = n4rng(k, st);
const canAvg = !!r.avg && (cfg.avgRanges || []).indexOf(st.r) >= 0; if (!canAvg) st.avg = false;
if (st.avg || st.pick == null || !n4can(r) || !r.bars[st.pick]) st.pick = null;
let h = '<div class="n4-hd' + (st.pick != null ? " n4-pick" : "") + '">' + n4head(cfg, r, st.pick, st.avg) + "</div>";
h += '<div id="n4viz">' + (r.kind === "html" ? r.html : n4bars(r, st.avg, st.pick)) + "</div>";
h += '<div id="n4pill">' + (canAvg ? '<button class="n4-pill' + (st.avg ? " n4-on" : "") + '" data-a="n4avg">' + n4pillT(r, st.avg) + "</button>"
: (r.pill !== undefined ? r.pill : (!r.ex && cfg.avgRanges && cfg.avgRanges.length ? '<div class="n4-pill n4-off">Average</div>' : ""))) + "</div>";
h += '<div id="n4below">' + (st.r === "D" && n4pday(k) ? cfg.dayBelow(n4pday(k)) : (cfg.below && (cfg.below[st.r] !== undefined ? cfg.below[st.r] : cfg.below.all)) || "") + "</div>";
return h;
}
const n4rk = k => (N4P[k] && N4P[k].i && N4P[k].i.rk) || N4RK;   // 14.7: a page can have fewer ranges (Scale weight: W M 6M Y)
function n4seg(k) {
const st = n4st(k), rk = n4rk(k); if (rk.indexOf(st.r) < 0) st.r = rk[0]; const i = rk.indexOf(st.r);
return '<div class="n4-seg" style="grid-template-columns:repeat(' + rk.length + ',1fr)"><i class="n4-th" style="width:calc((100% - 4px) / ' + rk.length + ');transform:translateX(' + (i * 100) + '%)"></i>'
+ rk.map(x => '<button data-a="n4r" data-r="' + x + '"' + (x === st.r ? ' class="on"' : "") + ' style="font-weight:' + (x === st.r ? 600 : 500) + '">' + x + "</button>").join("") + "</div>";
}
function n4wrap(k, body) { return '<div class="n4 ' + (N4P[k].c || "") + '" data-n4="' + k + '">' + body + "</div>"; }
function vDash4() {
let h = n4layout(N4P.n4dash.h);   // 14.8: your card order from Customize Dashboard
h = h.replace(/(<a class="n4-avatar"[^>]*>)NI<\/a>/, (_, a) => a + n4avatar(44).replace(/^<span class="n4-pav"[^>]*>|<\/span>$/g, "") + "</a>");
const t = today(), w = S.weights[t];
let sub, rv;
if (w) {
const m = n4wmap(), pk = n4wprev(m, t), kg = +w.kg, df = pk ? Math.round((kg - m[pk]) * 10) / 10 : null;
const when = pk === n4add(t, -1) ? "yesterday" : "last time";
sub = df == null ? "Logged today" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + when : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + when : "Same as " + when;
rv = '<b class="n4-cc">' + kg.toFixed(1) + "<small>kg</small></b>" + N4RCH;
} else { sub = "Not logged yet today"; rv = '<span class="n4-wlog">Log</span>'; }
h = h.replace("@WSUB@", sub).replace("@WRV@", rv).replace("@WKCARD@", n4wkBody());
let live = "";
if (storageBroken) live += '<div class="d2bk"><i></i>' + esc(storageBroken) + "</div>";
if (0 && activeSession()) live += '<button class="d2p press" data-a="resume"><div class="m"><b>' + esc(activeSession().name) + "</b><span>Workout in progress</span></div><em>Resume</em></button>";
if (live) h = h.replace('<div class="n4-dpad">', '<div class="n4-dpad"><div class="n4-live">' + live + "</div>");
return n4wrap("n4dash", h);
}
function vPage4(k) {
if (k.startsWith("n4x") && !N4P[k]) n4xBuild(k);
if (N4V[k]) return N4V[k]();   // 14.8: Settings, Customize Dashboard, Body details and their pages
const P = N4P[k]; if (!P) return "";
if (k === "n4score") return n4wrap(k, n4scorePage((PAGE && PAGE.day) || N4TODAY)).replace('class="n4 ', 'class="n4 n4-quiet ');   // 15.53 speed: only the ring moves, once the page has stopped sliding
if (k === "n4weighin") return n4wrap(k, P.h.replace('<div id="n4wi"></div>', '<div id="n4wi">' + n4wiBody() + "</div>"));
N4STILL = true;   // 15.53 speed: a page slides in with its graph finished; only a change of range moves it
let h = P.h.replace(/NitFit @VER@/g, "NitFit " + APP_VERSION).replace("@WKCARD@", n4wkBody());
if (P.i) h = h.replace('<div id="app"></div>', n4seg(k) + '<div id="n4in">' + n4inner(k) + "</div>");
N4STILL = false; return n4wrap(k, h);
}
function n4redraw() {
const k = PAGE && PAGE.kind, box = $("#n4in"); if (!k || !box || !N4P[k] || !N4P[k].i) return;
const st = n4st(k), seg = $("#page .n4-seg");
if (seg) { $(".n4-th", seg).style.transform = "translateX(" + (n4rk(k).indexOf(st.r) * 100) + "%)"; $$("button", seg).forEach(b => { b.style.fontWeight = b.dataset.r === st.r ? "600" : "500"; b.classList.toggle("on", b.dataset.r === st.r); }); }
const h = n4inner(k), j = h.indexOf('<div id="n4below">'), nb = $("#n4below", box);
if (j > 0 && nb && box._n4b === h.slice(j)) {
while (box.firstChild && box.firstChild !== nb) box.removeChild(box.firstChild);
nb.insertAdjacentHTML("beforebegin", h.slice(0, j));
} else { box.innerHTML = h; box._n4b = j > 0 ? h.slice(j) : null; }
}
ACT.n4go = el => openPage({ kind: el.dataset.k });
ACT.n4soon = () => toast("Not built yet");
ACT.n4r = el => { const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); if (st.r === el.dataset.r) return; st.r = el.dataset.r; st.pick = null; haptic(); n4redraw(); };
ACT.n4avg = () => {
const k = PAGE && PAGE.kind; if (!k) return; const st = n4st(k); st.avg = !st.avg; haptic();
const ch = $("#n4in .n4-ch"), pill = $("#n4in .n4-pill"), hadPick = st.pick != null; st.pick = null;
if (!ch || !pill || hadPick) return n4redraw();
ch.classList.toggle("n4-avg", st.avg); pill.classList.toggle("n4-on", st.avg); const hd = $("#n4in .n4-hd"); if (hd) hd.innerHTML = n4head(N4P[k].i, n4rng(k, st), null, st.avg); pill.innerHTML = n4pillT(n4rng(k, st), st.avg);
};
let N4G = null;
function n4gAt(pl, r, x) {
const rc = pl.getBoundingClientRect(), p = (x - rc.left) / rc.width; let k = -1, d = 1e9;
r.bars.forEach((v, i) => { const q = Math.abs(n4at(r, i) - p); if (v && q < d) { d = q; k = i; } }); return k;
}
function n4gShow(i) {
const box = $("#n4in"), k = PAGE && PAGE.kind; if (!N4G || !box || N4G.k !== k || !N4P[k] || !N4P[k].i) return;
const cfg = N4P[k].i, st = n4st(k), r = n4rng(k, st), hd = $(".n4-hd", box), mk = $(".n4-mk", box), ch = $(".n4-ch", box); if (!hd || !mk || !ch) return;
hd.classList.toggle("n4-pick", i != null); hd.innerHTML = n4head(cfg, r, i, st.avg); const pb = $(".n4-pill.n4-on", box); if (pb && r.ex) pb.innerHTML = n4pillT(r, true, i);
mk.innerHTML = i != null ? n4marks(r, i, st.avg) : ""; ch.classList.toggle("n4-gon", i != null);
$$(".n4-bars [data-i]", ch).forEach(b => b.classList.toggle("n4-sel", i != null && b.dataset.i === String(i)));
}
document.addEventListener("pointerdown", e => {
const pl = e.target.closest && e.target.closest(".n4-gl"), k = PAGE && PAGE.kind; if (!pl || e.button > 0 || N4G || !k || !N4P[k] || !N4P[k].i) return;
const st = n4st(k), i = n4gAt(pl, n4rng(k, st), e.clientX); if (i < 0) return;
N4G = { id: e.pointerId, k, x: e.clientX, t: Date.now(), i, was: st.pick, moved: false }; n4gShow(i);
});
document.addEventListener("pointermove", e => {
if (!N4G || N4G.id !== e.pointerId) return; const pl = $("#n4in .n4-gl"), k = PAGE && PAGE.kind; if (!pl || k !== N4G.k) return;
if (Math.abs(e.clientX - N4G.x) > 6) N4G.moved = true;
const i = n4gAt(pl, n4rng(k, n4st(k)), e.clientX); if (i >= 0 && i !== N4G.i) { N4G.i = i; n4gShow(i); }
});
const n4gEnd = e => {
if (!N4G || N4G.id !== e.pointerId) return; const G = N4G, st = N4P[G.k] && N4P[G.k].i ? n4st(G.k) : null;
if (!st || !PAGE || PAGE.kind !== G.k) { N4G = null; return; }
if (e.type === "pointercancel") st.pick = G.was;                                             // the finger was scrolling the page
else st.pick = !G.moved && Date.now() - G.t < 350 && !st.avg && G.was !== G.i ? G.i : null;   // a quick tap keeps the bar
n4gShow(st.pick); N4G = null;
};
document.addEventListener("pointerup", n4gEnd); document.addEventListener("pointercancel", n4gEnd);
const N4MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const N4WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const n4dt = s => { const p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const n4iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const n4add = (s, n) => { const d = n4dt(s); d.setDate(d.getDate() + n); return n4iso(d); };
const n4wsd = () => { try { return S.settings.n4 && S.settings.n4.wkStart === "mon" ? 1 : 0; } catch (_) { return 0; } };
const n4wl = () => n4wsd() ? "MTWTFSS" : "SMTWTFS";
const n4mon0 = s => { const d = n4dt(s); d.setDate(d.getDate() - ((d.getDay() + 7 - n4wsd()) % 7)); return n4iso(d); };   // first day of that week
(function n4fill() {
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
const N4TODAY = window.N4REAL;
function n4dial(size, w, f, kcls, arrow, still) {
const m = size / 2, r = (size - w) / 2, c = 2 * Math.PI * r; f = Math.max(0, Math.min(1, f || 0));
const half = (w / 2) / r * 180 / Math.PI, L = Math.max(.01, c * f - w), off = c - L, rot = Math.max(half, f * 360 - half);
let s = '<svg class="dsv ' + kcls + '"' + (still ? "" : ' data-f="' + f.toFixed(5) + '" data-off="' + off.toFixed(3) + '" data-rot="' + rot.toFixed(3) + '"')
+ ' width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">'
+ '<circle cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--trk)" stroke-width="' + w + '"/>';
if (f >= .999) s += '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '"/>';
else if (f > 0) s += '<circle class="arc" cx="' + m + '" cy="' + m + '" r="' + r.toFixed(2) + '" fill="none" stroke="var(--c)" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(3)
+ '" stroke-dashoffset="' + (still ? off : c).toFixed(3) + '" transform="rotate(' + (-90 + half).toFixed(4) + " " + m + " " + m + ')"' + (still ? "" : ' style="transition:stroke-dashoffset .9s cubic-bezier(.25,.46,.2,1)"') + "/>";
if (arrow && f > .004) s += '<g class="dbg" style="transform-origin:' + m + "px " + m + "px;" + (still ? "transform:rotate(" + rot + "deg)" : "transition:transform .9s cubic-bezier(.25,.46,.2,1)") + '"><g transform="translate(' + m + " " + (m - r).toFixed(2) + ") scale(" + (w / 19).toFixed(3)
+ ')"><g' + (still ? "" : ' class="n4-pop"') + '><path d="M-4.4 0h7.6M0.2 -3.4L3.6 0L0.2 3.4" fill="none" stroke="#000" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>';
return s + "</svg>";
}
function n4rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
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
function n4move(rec, iso) {
const v = n4kcal(rec, iso), mx = Math.max(...v, 1), pk = v.indexOf(Math.max(...v)), isT = iso === N4TODAY;
const t = new Date(), nowQ = isT ? Math.min(96, Math.floor((t.getHours() * 60 + t.getMinutes()) / 15)) : 96;
const rest = Math.max(0, rec.kt - rec.k), work = !!(rec.s || rec.h);
const nh = Math.ceil(nowQ / 4), hv = [...Array(24)].map((_, hr) => { let k = 0; for (let q = hr * 4; q < Math.min(hr * 4 + 4, nowQ); q++) k += v[q]; return k; });
const pkv = Math.max(...hv, 1) * 1.04, step = [25, 50, 100, 150, 200, 250, 500, 1000].find(x => pkv <= x * 4) || Math.ceil(pkv / 4000) * 1000, top = step * Math.max(2, Math.ceil(pkv / step));
let g = '<div class="n4-ch n4-kch"><div class="n4-pl n4-mbars" data-d="' + iso + '" data-n="' + nh + '">';
Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).forEach(t => { g += '<span class="n4-hl' + (t ? "" : " n4-z") + '" style="bottom:' + (t / top * 100) + '%"><b>' + t + "</b></span>"; });   // 14.9.2: numbers only
[0, 25, 50, 75, 100].forEach(x => { g += '<span class="n4-vl" style="left:' + x + '%"></span>'; });   // 15.40: Nit's drawing
g += '<div class="n4-bars">' + hv.map((k, hr) => hr >= nh ? "" : '<i data-h="' + hr + '" style="left:' + (hr / 24 * 100) + "%;width:" + (100 / 24) + '%">' + (k ? '<em style="height:' + Math.max(1.5, k / top * 100).toFixed(1) + '%"></em>' : "") + "</i>").join("") + "</div>";
g += '</div><div class="n4-xl">' + ["12 AM", "6 AM", "12 PM", "6 PM"].map((t, i) => '<span style="left:' + (i * 25) + '%">' + t + "</span>").join("") + "</div></div>";
const sub = n4fmt(rec.k) + " active, " + n4fmt(rest) + " resting" + (isT ? " so far" : "");
return '<span class="n4-bl">Calories</span><b class="n4-bn n4-cc n4-kbig" data-v="' + n4fmt(rec.kt) + '">' + n4fmt(rec.kt) + "<i>KCAL</i></b>"
+ '<span class="n4-ksub" data-v="' + sub + '">' + sub + "</span>" + g;
}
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
function n4week(iso) {
const m0 = n4mon0(iso); let h = "";
for (let i = 0; i < 7; i++) {
const d = n4add(m0, i), rec = N4DAY[d], fu = d > N4TODAY;
h += '<button class="n4-swd' + (d === iso ? " n4-on" : "") + (d === N4TODAY ? " n4-td" : "") + (fu || !rec ? " n4-fu" : "") + '"' + (fu || !rec ? "" : ' data-a="n4day" data-d="' + d + '"') + "><b>" + n4wl()[i] + "</b>"
+ n4dial(40, 8, rec && !fu ? rec.f : 0, "n4-k-score" + (n7off(d) ? " n7-gr" : "")) + "</button>";
}
return h;
}
function n4ord(n) { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
function n4dayword(iso) { return iso === N4TODAY ? "Today" : iso === n4add(N4TODAY, -1) ? "Yesterday" : n4dt(iso).getDate() + " " + N4MON[n4dt(iso).getMonth()].slice(0, 3); }
function n4title(iso) { const d = n4dt(iso); return (iso === N4TODAY ? "Today " : N4WD[d.getDay()] + " ") + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + " " + d.getFullYear(); }
const N4FIG = { c: "chest", b: "back", l: "legs" };   // the kind of a workout day and its two pictures
function n4scorePage(iso) {
const rec = N4DAY[iso] || N4DAY[N4TODAY];
n4kcal(rec, iso);   // 14.6: sets rec.k and rec.kt for this day before they are shown
const pl = !rec.s && rec.pl;   // 14.9.2: not trained yet, show the plan with 0 bars
const body = pl ? '<div class="n4-bodyday n4-plan' + (pl.t === "l" ? " n4-legs" : "") + '"><img decoding="async" src="pictures/workouts-small/figure-' + N4FIG[pl.t] + '-front.webp" alt=""><img decoding="async" src="pictures/workouts-small/figure-' + N4FIG[pl.t] + '-back.webp" alt=""></div>'
: rec.t ? '<div class="n4-bodyday' + (rec.t === "l" ? " n4-legs" : "") + '"><img decoding="async" src="pictures/workouts-small/figure-' + N4FIG[rec.t] + '-front.webp" alt=""><img decoding="async" src="pictures/workouts-small/figure-' + N4FIG[rec.t] + '-back.webp" alt=""></div>' : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
const mx = Math.max(5, ...rec.x);
const exd = pl ? '<div class="n4-eb n4-eb0" style="grid-template-columns:repeat(' + pl.x + ',1fr)">' + "<i><em></em></i>".repeat(pl.x) + "</div>" + n4exAxis(pl.x)
: rec.x.length ? '<div class="n4-eb" style="grid-template-columns:repeat(' + rec.x.length + ',1fr)">' + rec.x.map(v => '<i><em style="height:' + (v / mx * 100).toFixed(1) + '%"></em></i>').join("")
+ '</div>' + n4exAxis(rec.x.length) : '<div class="n4-rest">' + (iso === N4TODAY ? "No workout yet" : "Rest day") + "</div>";
return N4P.n4score.h.replace("@TITLE@", n4title(iso)).replace("@WEEK@", n4week(iso)).replace("@DIAL@", n7off(iso) ? n7gray(256, 50) : n4dial(256, 50, rec.f, "n4-k-score", true))
.replace("@SCORE@/100", n7off(iso) ? "Paused" : Math.round(rec.f * 100) + "/100").replace(/@DAYW@/g, n4dayword(iso)).replace("@SETS@", rec.s).replace("@BODY@", body)
.replace("@EXN@", rec.x.length).replace("@EXD@", exd).replace("@KCAL@", n4fmt(rec.k)).replace("@MOVE@", n4move(rec, iso))
.replace("@STEPS@", n4fmt(rec.st)).replace("@DIST@", (+rec.di).toFixed(2)).replace("@ELEV@", rec.el);
}
function n4goDay(iso, dir) {
if (!PAGE || PAGE.kind !== "n4score" || !N4DAY[iso] || iso > N4TODAY) return;
const cur = PAGE.day || N4TODAY; if (iso === cur) return;
PAGE.day = iso; haptic(); renderPage();
const b = $("#n4day"); if (b) b.classList.add(dir == null ? (iso < cur ? "n4-inl" : "n4-inr") : dir < 0 ? "n4-inl" : "n4-inr");
}
ACT.n4day = el => n4goDay(el.dataset.d);
let N4SX = 0, N4SY = 0;
document.addEventListener("touchstart", e => { if (!PAGE || PAGE.kind !== "n4score" || !e.touches[0] || $("#n4cal") || e.touches[0].clientX < 22) return; N4SX = e.touches[0].clientX; N4SY = e.touches[0].clientY; }, { passive: true });
document.addEventListener("touchend", e => {
if (!PAGE || PAGE.kind !== "n4score" || !N4SX || !e.changedTouches[0]) return;
const dx = e.changedTouches[0].clientX - N4SX, dy = e.changedTouches[0].clientY - N4SY; N4SX = 0;
if (Math.abs(dx) < 56 || Math.abs(dy) > Math.abs(dx) * .7) return;
const cur = PAGE.day || N4TODAY; n4goDay(n4add(cur, dx > 0 ? -1 : 1), dx > 0 ? -1 : 1);
}, { passive: true });
function n4calRing(f) {
const D = 38.8, w = 8.3, m = D / 2, r = (D - w) / 2, c = 2 * Math.PI * r; f = Math.max(0, Math.min(1, f || 0));
const ring = '" cx="' + m + '" cy="' + m + '" r="' + r + '" fill="none" stroke-width="' + w + '"';
let s = '<svg class="n4-crg n4-k-score" viewBox="0 0 ' + D + " " + D + '"><circle class="t' + ring + "/>";
if (f >= .999) s += '<circle class="a' + ring + "/>";
else if (f > 0) {
s += '<circle class="a' + ring + ' stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(2) + " " + c.toFixed(2) + '" transform="rotate(-90 ' + m + " " + m + ')"/>';
if (c * (1 - f) < w) { const at = (l, cl) => { const a = l / r - Math.PI / 2; return '<circle class="' + cl + '" cx="' + (m + r * Math.cos(a)).toFixed(2) + '" cy="' + (m + r * Math.sin(a)).toFixed(2) + '" r="' + w / 2 + '"/>'; };
s += at(c * f + .9, "s") + at(c * f, "e"); }
}
return s + "</svg>";
}
function n4calHTML() {
const first = Object.keys(N4DAY).sort()[0], cur = (PAGE && PAGE.day) || N4TODAY;
let d = n4dt(first.slice(0, 8) + "01"), end = n4dt(N4TODAY); end = new Date(end.getFullYear(), end.getMonth() + 2, 0);   // through next month
let h = "";
while (d <= end) {
const y = d.getFullYear(), mo = d.getMonth(), n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
h += '<section class="n4-cm" data-t="' + N4MON[mo] + " " + y + '"><div class="n4-cmh"><span style="grid-column:' + (lead + 1) + '">' + N4MON[mo].slice(0, 3) + '</span></div><div class="n4-cg">';
for (let i = 0; i < lead; i++) h += "<i></i>";
for (let k = 1; k <= n; k++) {
const iso = n4iso(new Date(y, mo, k)), rec = N4DAY[iso], fu = iso > N4TODAY;
h += '<button class="n4-cd' + (fu ? " n4-fu" : "") + (iso === N4TODAY ? " n4-td" : "") + (iso === cur ? " n4-cur" : "") + '"' + (rec && !fu ? ' data-a="n4calday" data-d="' + iso + '"' : "")
+ "><b>" + k + "</b>" + (n7off(iso) ? n4calRing(0).replace("n4-k-score", "n4-k-score n7-gr") : n4calRing(rec && !fu ? rec.f : 0)) + "</button>";
}
h += "</div></section>"; d = new Date(y, mo + 1, 1);
}
return '<div class="n4 n4-calov n4-rcal" id="n4cal"><div class="n4-calsh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">'
+ '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>'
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
const el = sc.querySelector(".n4-cur") || sc.querySelector(".n4-td");
if (el) { const mo = el.closest(".n4-cm"), pv = mo.previousElementSibling, at = q => q.getBoundingClientRect().top - sc.getBoundingClientRect().top;
sc.scrollTop = Math.max(0, pv ? at(pv.querySelector(".n4-cg").lastElementChild) : at(mo)); }
n4calTitle(); sc.addEventListener("scroll", n4calTitle, { passive: true });
requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add("n4-open")));
};
ACT.n4calx = () => { const ov = $("#n4cal"); if (!ov) return; ov.classList.remove("n4-open"); setTimeout(() => ov.remove(), 380); };
ACT.n4calday = el => { const d = el.dataset.d; ACT.n4calx(); if (PAGE && PAGE.kind === "n4score") n4goDay(d); };
let N4EX = null, N4EY = 0, N4EDX = 0, N4ET = 0, N4EON = false;
document.addEventListener("touchstart", e => {
N4EX = null; N4EON = false; const t = e.touches[0];
if (!t || e.touches.length > 1 || !PAGE || !PAGE.kind || !(PAGE.kind.startsWith("n4") || PAGE.kind === "iwrec" || PAGE.kind === "wlog") || PAGE.kind === "n4score" || $("#n4cal") || (e.target.closest && e.target.closest(".r20-ch,.n4-seg,.n4-gl,.n4-wrl,#n4wks"))) return;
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
function n4exAxis(n) {
const pad = "padding:0 calc(50% / " + n + ")";
if (n < 3) return '<div class="n4-ebt" style="' + pad + '"><i></i><span></span>' + (n > 1 ? "<i></i>" : "") + '</div><div class="n4-ebx" style="' + pad + '"><span>1st</span>' + (n > 1 ? "<span>" + n4ord(n) + "</span>" : "") + "</div>";
const m = Math.round((n - 1) / 2), f = m / (n - 1);
return '<div class="n4-ebt" style="' + pad + '"><i></i><span style="flex:' + m + '"></span><i></i><span style="flex:' + (n - 1 - m) + '"></span><i></i></div>'
+ '<div class="n4-ebx n4-ebx3" style="' + pad + '"><div><span>1st</span><span style="left:' + (f * 100).toFixed(2) + '%">' + n4ord(m + 1) + "</span><span>" + n4ord(n) + "</span></div></div>";
}
const N4RCH = '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function n4wmap() {
const m = Object.assign({}, N4WT);
try { Object.keys(S.weights || {}).forEach(k => { const w = S.weights[k]; if (w && +w.kg && !w.demo) m[k] = Math.round(+w.kg * 10) / 10; }); } catch (e) {}
return m;
}
const n4wfirst = () => Object.keys(n4wmap()).sort()[0] || N4TODAY;
function n4wprev(m, iso) {   // the weigh-in before iso (sorted keys, binary search: fast for a year of days)
if (!m.__k) Object.defineProperty(m, "__k", { value: Object.keys(m).sort() });
const k = m.__k; let lo = 0, hi = k.length - 1, b = null;
while (lo <= hi) { const mid = (lo + hi) >> 1; if (k[mid] < iso) { b = k[mid]; lo = mid + 1; } else hi = mid - 1; }
return b;
}
function n4wstate(m, iso) {
if (iso > N4TODAY) return "fu";
if (m[iso] == null) return iso === N4TODAY ? "td" : "miss";
const p = n4wprev(m, iso); return p && m[iso] < m[p] ? "dn" : "up";
}
const N4WPX = 9;                                  // ruler: points for every 0.1 kg
let N4WR = null;                                  // the ruler on screen: { lo, hi, auto, raf, t }
let N4WQ = null;                                  // the ruler sheet's own state while it is open: { wsel, wv }
const n4ws = () => N4WQ || PAGE || {};
const n4wq = q => { const r = $(N4WQ ? "#sheet" : "#page"); return r && r.querySelector(q); };
const n4won = () => !!N4WQ || !!(PAGE && PAGE.kind === "n4weighin");
const n4wsel0 = () => n4ws().wsel || N4TODAY;
const n4wnear = (m, d) => { const p = n4wprev(m, d); return p ? m[p] : m.__k[0] ? m[m.__k[0]] : null; };   // the last weight before that day
function n4winfo() {
const m = n4wmap(), d = n4wsel0(), x = n4dt(d), log = m[d] != null, set = n4ws().wv != null, near = n4wnear(m, d);
const v = set ? n4ws().wv : log ? m[d] : near, pk = n4wprev(m, d), df = pk && v != null ? Math.round((v - m[pk]) * 10) / 10 : null, when = pk === n4add(d, -1) ? (d === N4TODAY ? "yesterday" : "the day before") : "last time";
const lab = d === N4TODAY ? "Today" : d === n4add(N4TODAY, -1) ? "Yesterday" : N4WD[x.getDay()].slice(0, 3) + " " + x.getDate() + " " + N4MON[x.getMonth()].slice(0, 3) + (x.getFullYear() !== n4dt(N4TODAY).getFullYear() ? " " + x.getFullYear() : "");
const mv = df == null ? (v == null ? "Slide to your weight" : "Your first weigh-in") : !set && !log && d !== N4TODAY ? "No weigh-in" : df > 0 ? "Up " + df.toFixed(1) + " kg from " + when : df < 0 ? "Down " + (-df).toFixed(1) + " kg from " + when : "Same as " + when;
return { d, v, lab, log, mv, dim: !set && !log && d !== N4TODAY, save: set || !log };
}
const n4whero = I => '<span>' + I.lab + (I.lab === "Today" && !n6red() ? '<i class="n6-wl">' + n6wlab() + '</i>' : "") + '</span><button class="n4-wn' + (I.dim ? " n4-no" : "") + '" data-a="n4wtype" aria-label="Type the weight"><b>' + (I.v == null ? "--" : I.v.toFixed(1)) + "</b><small>kg</small></button><em>" + I.mv + "</em>";
const n4wbtn = I => I.save ? '<button class="n4-wbtn n4-go" data-a="n4wsave"' + (I.v == null ? " disabled" : "") + ">Save</button>" : '<button class="n4-wbtn" disabled>Saved</button>';
function n4wruler() {
const m = n4wmap(), w = Object.values(m), lo = Math.max(35, Math.floor(w.length ? Math.min(...w) : 60) - 15), hi = Math.min(150, Math.ceil(w.length ? Math.max(...w) : 60) + 15);
N4WR = { lo, hi, auto: false, raf: 0, t: 0 };
let l = ""; for (let k = lo; k <= hi; k++) l += '<b style="left:' + ((k - lo) * 10 * N4WPX) + 'px">' + k + "</b>";
return '<div class="n4-wrl"><div class="n4-wrs" data-w="rs"><div class="n4-wrt" style="width:' + ((hi - lo) * 10 * N4WPX) + 'px">' + l + "</div></div><i></i></div>";
}
const n4wwin = d => Math.floor(daysBetween(d, N4TODAY) / 7);   // 0 = the last 7 days, 1 = the 7 days before them
const n4wdays = k => { const end = n4add(N4TODAY, -7 * k); return [...Array(7)].map((_, i) => n4add(end, i - 6)); };
const n4wweeks = () => n4wwin(n4wfirst()) + 1;
const n4wwk = () => PAGE.wk != null ? PAGE.wk : n4wwin(n4wsel0());
function n4wlevel(m, k) {
const has = n4wdays(k).map(d => m[d]).filter(v => v != null); if (!has.length) { const v = n4wnear(m, n4wdays(k)[0]); has.push(v == null ? 60 : v); }
const a = Math.min(...has), b = Math.max(...has), half = Math.max(.6, (b - a) / 2), mid = (a + b) / 2;
return v => Math.max(14, Math.min(100, 58 + (v - mid) / half * 40)).toFixed(1) + "%";
}
function n4wweek(k) {
const m = n4wmap(), sel = n4wsel0(), H = n4wlevel(m, k);
return n4wdays(k).map(d => { const x = n4dt(d), on = d === sel, v = on && n4ws().wv != null ? n4ws().wv : m[d], prop = on && (n4ws().wv != null || v == null), w = v != null ? v : prop ? n4wnear(m, d) : null;
return '<button class="n4-wkd' + (on ? " n4-on" : "") + (m[d] != null ? " n4-has" : "") + (d === N4TODAY ? " n4-td" : "") + '" data-a="n4wsel" data-d="' + d + '" aria-label="' + x.getDate() + " " + N4MON[x.getMonth()] + (m[d] != null ? ", " + m[d].toFixed(1) + " kg" : ", no weigh-in") + '"><i>'
+ (w != null ? '<u class="' + (prop ? "n4-pr" : "") + '" style="height:' + H(w) + '"><b>' + w.toFixed(1) + "</b></u>" : "") + "</i><span>" + LV_SAB[x.getDay()] + "</span><em>" + x.getDate() + "</em></button>"; }).join("");
}
function n4wkhead() {
const m = n4wmap(), k = n4wwk(), ds = n4wdays(k), has = ds.map(d => m[d]).filter(v => v != null), a = n4dt(ds[0]), b = n4dt(ds[6]), M = x => N4MON[x.getMonth()].slice(0, 3);
return '<b class="n4-ct">' + (k ? a.getDate() + (a.getMonth() !== b.getMonth() ? " " + M(a) : "") + " to " + b.getDate() + " " + M(b) + (b.getFullYear() !== n4dt(N4TODAY).getFullYear() ? " " + b.getFullYear() : "") : "Last 7 days") + '</b><span class="n4-cs">Average</span><b class="n4-big">'
+ (has.length ? (has.reduce((x, y) => x + y, 0) / has.length).toFixed(1) : "--") + "<small>kg</small></b>";
}
function n4wfill(all) {
const st = $("#n4wks"); if (!st) return; const n = st.children.length, k = n4wwk();
[...st.children].forEach((s, i) => { const w = n - 1 - i, near = Math.abs(w - k) < 3; if (near && (all || !s.firstChild)) s.innerHTML = n4wweek(w); else if (!near && s.firstChild) s.textContent = ""; });
}
function n4wmonth() {
const m = n4wmap(), sel = n4wsel0(), k = n4wwk(), mon = (n4wwin(sel) === k ? sel : n4wdays(k)[6]).slice(0, 7), n = new Date(+mon.slice(0, 4), +mon.slice(5), 0).getDate();
let got = 0, past = 0, h = ""; for (let i = 1; i <= n; i++) { const d = mon + "-" + String(i).padStart(2, "0"), fu = d > N4TODAY, y = m[d] != null && !fu; if (!fu) past++; if (y) got++; h += '<circle class="' + (y ? "n4-y" : fu ? "n4-fu" : "n4-no") + '" cx="' + ((i - 1) % 8 / .07).toFixed(2) + '%" cy="' + (6.5 + ((i - 1) >> 3) * 17) + '" r="5.9"/>' + (d === N4TODAY ? '<circle class="n4-td" cx="' + ((i - 1) % 8 / .07).toFixed(2) + '%" cy="' + (6.5 + ((i - 1) >> 3) * 17) + '" r="' + (y ? 7.7 : 5.9) + '"/>' : ""); }
return '<a class="n4-card n4-wca" data-a="n4wcal">' + N4WGO + '<b class="n4-ct">' + N4MON[+mon.slice(5) - 1] + '</b><span class="n4-cs">Days weighed</span><b class="n4-big">' + got + "<small>of " + past + '</small></b><svg class="n4-wmo" aria-hidden="true">' + h + "</svg></a>";
}
const N4WGO = '<span class="n4-chev"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 1.8L6.8 5L3.6 8.2"/></svg></span>';
function n4wscale() {   // the way to Scale weight, with its last 30 days as a line in its own colour
const m = n4wmap(), P = [], ds = [...Array(30)].map((_, i) => n4add(N4TODAY, i - 29)), v = ds.map(d => m[d]).filter(x => x != null);
if (v.length > 1) { const a = Math.min(...v), b = Math.max(...v), q = Math.max(.6, b - a); ds.forEach((d, i) => { if (m[d] != null) P.push([i / 29 * 130, 41 - (m[d] - (a + b - q) / 2) / q * 38]); }); const l = P[P.length - 1]; if (l[0] < 129) P.push([130, l[1]]); }
const y = Object.keys(m).filter(d => d <= N4TODAY).sort().pop();
return '<a class="n4-card n4-wca n4-k-scale" data-a="n4go" data-k="n4scale">' + N4WGO + '<b class="n4-ct">Scale weight</b><span class="n4-cs">' + (y === N4TODAY || !y ? "Today" : y === n4add(N4TODAY, -1) ? "Yesterday" : n4dt(y).getDate() + " " + N4MON[n4dt(y).getMonth()].slice(0, 3)) + '</span><b class="n4-big">' + (y ? m[y].toFixed(1) : "--") + "<small>kg</small></b>"
+ '<svg class="n4-wsv" viewBox="0 0 130 44" preserveAspectRatio="none">' + (P.length ? '<path d="' + n4smooth(P) + '" vector-effect="non-scaling-stroke"/>' : "") + '</svg><div class="n4-wmx"><span>' + n4dt(ds[0]).getDate() + " " + N4MON[n4dt(ds[0]).getMonth()].slice(0, 3) + "</span><span>Today</span></div></a>";
}
const n4wset = I => '<div class="n4-wih" data-w="ih">' + n4whero(I) + "</div>" + n4wruler() + '<div data-w="ib">' + n4wbtn(I) + "</div>";
function n4wiBody() {
return n4wset(n4winfo()) + '<div class="n4-card n4-wwk"><div class="n4-wkh" id="n4wkh">' + n4wkhead() + '</div><div class="n4-wks" id="n4wks">' + "<section></section>".repeat(n4wweeks()) + '</div></div><div class="n4-wtw"><div id="n4wmo">' + n4wmonth() + "</div>" + n4wscale() + "</div>";
}
function n4wgo(v, now) {
const sc = n4wq("[data-w=rs]"), R = N4WR; if (!sc || !R) return; cancelAnimationFrame(R.raf); clearTimeout(R.t); R.auto = true;
const to = Math.round(((v == null ? 60 : v) - R.lo) * 10) * N4WPX, done = () => { sc.scrollLeft = to; R.t = setTimeout(() => { R.auto = false; }, 90); };
if (now || matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
let x = sc.scrollLeft, t0 = 0;
const step = t => { const dt = t0 ? Math.min(48, t - t0) : 16; t0 = t; x += (to - x) * (1 - Math.exp(-dt / 85)); if (Math.abs(to - x) < .6) return done(); sc.scrollLeft = x; R.raf = requestAnimationFrame(step); };
R.raf = requestAnimationFrame(step);
}
function n4wtop() { const I = n4winfo(), h = n4wq("[data-w=ih]"), b = n4wq("[data-w=ib]"); if (h) h.innerHTML = n4whero(I); const n = n4wbtn(I); if (b && b._h !== n) { b.innerHTML = n; b._h = n; } return I; }
function n4wscroll() {
const sc = n4wq("[data-w=rs]"), R = N4WR; if (!sc || !R || R.auto || !n4won()) return;
const v = Math.round((R.lo + Math.max(0, Math.min((R.hi - R.lo) * 10, Math.round(sc.scrollLeft / N4WPX))) / 10) * 10) / 10, I = n4winfo();
if (v !== (I.v == null ? 60 : I.v)) { n4ws().wv = v; n4wtop(); if (!N4WQ) n4wlive(v); }
clearTimeout(R.t); R.t = setTimeout(() => { if (!R.down && !R.auto) n4wgo(v); }, 160);   // at rest: settle exactly on a line
}
function n4wlive(v) {
const d = n4wsel0(), i = $('#n4wks [data-d="' + d + '"] i'); if (!i) return; let u = i.firstChild; if (!u) { i.innerHTML = "<u><b></b></u>"; u = i.firstChild; }
u.className = "n4-pr"; u.style.height = n4wlevel(n4wmap(), n4wwin(d))(v); u.firstChild.textContent = v.toFixed(1);
}
function n4wiMount() {
const sc = n4wq("[data-w=rs]"); if (!sc) return; n4wgo(n4winfo().v, true); sc.addEventListener("scroll", n4wscroll, { passive: true });
const dn = () => { const R = N4WR; if (!R) return; R.down = true; cancelAnimationFrame(R.raf); clearTimeout(R.t); R.auto = false; }, up = () => { if (N4WR) { N4WR.down = false; n4wscroll(); } };
sc.addEventListener("touchstart", dn, { passive: true }); sc.addEventListener("touchend", up, { passive: true }); sc.addEventListener("touchcancel", up, { passive: true });
sc.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; dn(); const x0 = e.clientX, s0 = sc.scrollLeft; const mv = q => { sc.scrollLeft = s0 - (q.clientX - x0); }, en = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", en); up(); }; addEventListener("pointermove", mv); addEventListener("pointerup", en); });
if (N4WQ) return;
const st = $("#n4wks"); PAGE.wk = n4wwk(); n4wfill(true); st.scrollLeft = (st.children.length - 1 - PAGE.wk) * st.clientWidth;
st.addEventListener("scroll", () => { const w = st.clientWidth; if (!w || !PAGE || PAGE.kind !== "n4weighin") return; const k = Math.max(0, st.children.length - 1 - Math.round(st.scrollLeft / w)); if (k === PAGE.wk) return;
PAGE.wk = k; n4wfill(); $("#n4wkh").innerHTML = n4wkhead(); $("#n4wmo").innerHTML = n4wmonth(); }, { passive: true });
}
function n4wiRedraw() { const box = $("#n4wi"); if (!box) return; box.innerHTML = n4wiBody(); n4wiMount(); }
function n4wpick(d) {
if (!PAGE || PAGE.kind !== "n4weighin" || !d || d > N4TODAY) return; if (d === n4wsel0() && PAGE.wv == null) return;
PAGE.wsel = d; PAGE.wv = null; n4wgo(n4wtop().v); n4wfill(true); $("#n4wmo").innerHTML = n4wmonth();
const st = $("#n4wks"), k = n4wwin(d); if (st && k !== PAGE.wk) st.scrollTo({ left: (st.children.length - 1 - k) * st.clientWidth, behavior: Math.abs(k - PAGE.wk) < 3 ? "smooth" : "auto" });
}
ACT.n4wsel = el => { haptic(); n4wpick(el.dataset.d); };
ACT.n4wtype = () => { const d = n4wsel0(); N4WQ = null; haptic(); ACT.weightSheet({ dataset: { d } }); };   // tap the number itself: type it, or delete that day
ACT.n4wsave = () => {
const I = n4winfo(), q = N4WQ; if (I.v == null) return; addEvent("weight.logged", { kg: I.v }, I.d); haptic();
if (q) { closeSheet(); toast("Saved"); render(); if (PAGE) renderPage(true); return; }
PAGE.wv = null; PAGE.wk = n4wwin(I.d); toast("Saved"); render(); n4wiRedraw();
};
ACT.n4wlog = () => {
haptic(); N4WQ = { wsel: N4TODAY, wv: null };
openSheet("Morning weigh-in", "", '<div class="n4 n4-shc"><div class="n4-k-weigh n4-wsh">' + n4wset(n4winfo()) + "</div></div>", { ios: true, name: "n4wlog" }); n4wiMount();
};
{ const _cs = closeSheet; closeSheet = function () { N4WQ = null; return _cs.apply(this, arguments); }; }
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") { PAGE.wv = null; n4wtop(); n4wiMount(); } return r; }; }
(function () {
const sw = saveWeight; saveWeight = function (v) { const r = sw.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
const sv = ACT.saveW; if (sv) ACT.saveW = function () { const r = sv.apply(this, arguments); if (PAGE && PAGE.kind === "n4weighin") n4wiRedraw(); return r; };
})();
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
let run = -1; const isPB = {}; hist.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = true; run = Math.max(run, t); });
const sessRows = list => list.slice().reverse().slice(0, 12).map(x => {
const vol = x.sets.reduce((a, z) => a + z.kg * z.r, 0);
return '<div class="n4-xs"><div class="n4-xsh"><b>' + fmtD(x.d) + "</b>" + (isPB[x.d] ? '<em>New PR</em>' : "") + "<span>" + x.sets.length + " sets" + (bw ? "" : " · " + n4fmt(vol) + " kg") + "</span></div>"
+ x.sets.map((z, i) => '<div class="n4-xsr"><i>' + (i + 1) + "</i><b>" + (bw ? "Body weight" : n4fmt(z.kg) + "<small>kg</small>") + "</b><span>" + z.r + " reps</span></div>").join("") + "</div>";
}).join("");
const tiles = (a, b) => '<div class="n4-xtl"><div><span>' + a[0] + "</span><b>" + a[1] + "</b></div><div><span>" + b[0] + "</span><b>" + b[1] + "</b></div></div>";
const below = (list, shown) => {
if (!list.length) return '<h2 class="n4-sh">Sessions</h2><p class="n4-xno">No sessions in this time.</p>';
const f = list[0], l = list[list.length - 1], ch = top(l) - top(f), bs = list.map(best).reduce((a, z) => (bw ? z.r > a.r : z.kg > a.kg || z.kg === a.kg && z.r > a.r) ? z : a);
const chTxt = list.length < 2 ? "First session" : ch > 0 ? "+" + n4fmt(ch) + " " + unit : ch < 0 ? "−" + n4fmt(-ch) + " " + unit : "Same";
return tiles(["Top set", setTxt(bs)], [list.length < 2 ? "Progress" : "Since " + fmtD(f.d).slice(4), chTxt]) + '<h2 class="n4-sh">Sessions</h2>' + sessRows(shown || list);
};
const slot = (days, tips, xl, vl, bwid) => {
const bars = days.map(g => { let m = 0; g.forEach(d => { if (by[d]) m = Math.max(m, top(by[d])); }); return m; });
const got = bars.filter(v => v), [lo, hi] = got.length ? n4xNice(Math.min(...got), Math.max(...got), step) : [0, 10];
const list = hist.filter(x => x.d >= days[0][0] && x.d <= days[days.length - 1][days[days.length - 1].length - 1]);
return { kind: "bars", line: true, label: "Heaviest", value: got.length ? n4fmt(Math.max(...got)) : "0", bars, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi],
bw: bwid, xl, vl, tips, empty: got.length ? undefined : "No sessions in this time", _list: list };
};
const day = d => [d], wk0 = n4mon0(N4TODAY), R = {};
const last = hist[hist.length - 1], ls = last.sets, mr = Math.max(...ls.map(z => z.r)), mx = mr <= 8 ? 8 : mr <= 12 ? 12 : 16;
R.D = { kind: "bars", label: last.d === N4TODAY ? "Today" : "Last session, " + fmtD(last.d), value: bw ? String(mr) : n4fmt(top(last)), bars: ls.map(z => z.r), max: mx, ticks: [0, mx / 2, mx], bw: .5, pu: "reps",
tips: ls.map((z, i) => "Set " + (i + 1) + (bw ? "" : ", " + n4fmt(z.kg) + " kg")), xl: ls.map((z, i) => ({ x: i / ls.length, t: "Set " + (i + 1) })), vl: ls.map((z, i) => i / ls.length).concat([1]), _list: [last] };
const wd = [...Array(7)].map((_, i) => n4add(wk0, i));
R.W = slot(wd.map(day), wd.map(fmtD), wd.map((d, i) => ({ x: i / 7, t: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i], on: d === N4TODAY })), [...Array(8)].map((_, i) => i / 7), .62);
const md = [...Array(30)].map((_, i) => n4add(N4TODAY, i - 29)), mon = md.map((d, i) => n4dt(d).getDay() === n4wsd() ? i : -1).filter(i => i >= 0);
R.M = slot(md.map(day), md.map(fmtD), n4five(md).xl, n4five(md).vl, .66);
const weeks = (n, end) => [...Array(n)].map((_, i) => [...Array(7)].map((_, j) => n4add(end, (i - n + 1) * 7 + j)));
const w6 = weeks(26, wk0), f6 = w6.map((w, i) => i === 0 || n4dt(w[0]).getMonth() !== n4dt(w6[i - 1][0]).getMonth() ? i : -1).filter(i => i >= 0);
R["6M"] = slot(w6, w6.map(w => "Week of " + fmtD(w[0]).slice(4)), f6.map(i => ({ x: i / 26, t: N4MON[n4dt(w6[i][6]).getMonth()][0] })), f6.map(i => i / 26).concat([1]), .66);
const wy = weeks(53, wk0), fy = wy.map((w, i) => i === 0 || n4dt(w[6]).getMonth() !== n4dt(wy[i - 1][6]).getMonth() ? i : -1).filter(i => i > 0);
R.Y = slot(wy, wy.map(w => "Week of " + fmtD(w[0]).slice(4)), fy.map(i => ({ x: i / 53, t: N4MON[n4dt(wy[i][6]).getMonth()][0] })), fy.map(i => i / 53).concat([1]), .66);
R["6M"].nodots = R.Y.nodots = true;
const bl = {}; N4RK.forEach(r => { bl[r] = below(R[r]._list); delete R[r]._list; });
if (hist.length > 1) bl.D = below([hist[hist.length - 2], last], [last]);
const h = N4P.n4ex.h.replace("n4-k-ex", "n4-k-ex n4-xpg").replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(name) + "</h1>");
N4P[k] = { h, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: [], below: bl, def: "M" } };
}
function n4wcalHTML() {
const m = n4wmap(), first = n4wfirst(), cur = (PAGE && PAGE.wsel) || N4TODAY;
let d = n4dt(first.slice(0, 8) + "01"); const end = n4dt(N4TODAY); let h = "";
while (d.getFullYear() < end.getFullYear() || d.getFullYear() === end.getFullYear() && d.getMonth() <= end.getMonth()) {
const y = d.getFullYear(), mo = d.getMonth(), n = new Date(y, mo + 1, 0).getDate(), lead = (new Date(y, mo, 1).getDay() + 7 - n4wsd()) % 7;
h += '<section class="n4-cm" data-t="' + N4MON[mo] + " " + y + '"><div class="n4-cmh"><span style="grid-column:' + (lead + 1) + '">' + N4MON[mo].slice(0, 3) + '</span></div><div class="n4-cg">';
for (let i = 0; i < lead; i++) h += "<i></i>";
for (let k = 1; k <= n; k++) {
const iso = n4iso(new Date(y, mo, k)), st = n4wstate(m, iso);
h += '<button class="n4-wcd' + (m[iso] != null ? " n4-has" : "") + (st === "fu" ? " n4-fu" : "") + ([0, 6].includes(n4dt(iso).getDay()) ? " n4-we" : "") + (iso === N4TODAY ? " n4-td" : "") + (iso === cur ? " n4-on" : "") + '"' + (st === "fu" ? "" : ' data-a="n4wcalday" data-d="' + iso + '"') + "><b>" + k + "</b>" + (m[iso] != null ? "<small>" + m[iso].toFixed(1) + "</small>" : "") + "</button>";
}
h += "</div></section>"; d = new Date(y, mo + 1, 1);
}
return '<div class="n4 n4-calov" id="n4cal"><div class="n4-calsh n4-k-weigh"><div class="n4-calhd"><button class="n4-circ n4-calx" data-a="n4calx" aria-label="Close">'
+ '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="n4calt"></h2></div>'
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
let N4WKSEL = null;
function n4wkBody(still) {
const days = [...Array(7)].map((_, i) => n4add(n4mon0(N4TODAY), i)), recs = days.map(d => N4DAY[d]);
const n = lvSes(days.filter(d => d <= N4TODAY)).length, sel = N4WKSEL, sr = sel != null ? recs[sel] : null;
let top;
if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + n + "</b>";
else { const d = n4dt(days[sel]); top = '<span class="n4-cs">' + N4WD[d.getDay()].slice(0, 3) + " " + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + '</span><b class="n4-big n4-cc">' + (sr && sr.s ? Math.max(1, sr.m) + "<small>min</small>" : "Rest") + "</b>"; }
const ti = days.indexOf(N4TODAY);
const cols = recs.map((r, i) => { const v = r && r.m && days[i] <= N4TODAY ? Math.round(r.f * 100) : 0;   // 14.9: rest day = empty
return '<i data-a="n4wkbar" data-i="' + i + '" class="' + (sel != null && sel !== i ? "n4-dim" : "") + (sel === i ? " n4-on" : "") + '">' + (v ? '<em style="height:' + v + '%"></em>' : "") + "</i>"; }).join("");
const lab = n4wl().split("").map((l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>").join("");
return top + '<div class="n4-wk n4-wkw' + (still ? " n4-still" : "") + '"><div class="n4-wp">' + cols + '</div><div class="n4-wx">' + lab + "</div></div>";
}
function n4wkRedraw() { $$(".n4-wkcard").forEach(c => { const chev = c.querySelector(".n4-chev"), ct = c.querySelector(".n4-ct"); c.innerHTML = ""; c.append(ct, chev); c.insertAdjacentHTML("beforeend", n4wkBody(true)); }); }
ACT.n4wkbar = el => { const i = +el.dataset.i; N4WKSEL = N4WKSEL === i ? null : i; haptic(); n4wkRedraw(); };
ACT.n4wkcard = () => { if (N4WKSEL != null) { N4WKSEL = null; haptic(); n4wkRedraw(); return; } openPage({ kind: "n4workouts" }); };
const N4FIX = ["score"], N4DASH0 = N4FIX.concat(["sets", "ex", "work", "weighin", "m-lats", "m-sidedelts", "scale"]), N4LAY = 2;
const N4KIND = ["work", "ex", "sets", "weighin", "scale", "steps", "sleep", "records", "next", "streak", "strength", "goal", "last", "time", "wdays", "sizes", "stepgoal", "dist", "bedtime", "stages"];
function n4dash(L, meas, lay) {
if (!Array.isArray(L)) return N4DASH0.slice();
const has = L.includes("weighin"), ok = id => N4KIND.includes(id) || id.startsWith("m-") && N4MUS[id.slice(2)] || id.startsWith("b-") && (meas || []).some(m => m && "b-" + m.id === id), out = [];
L.forEach(id => { if (typeof id !== "string") return; if (id === "weigh" && !has) id = "weighin"; if (ok(id) && !out.includes(id)) out.push(id); });
if (lay !== N4LAY) { const top = ["sets", "ex", "work", "weighin"].filter(id => id === "ex" || id === "work" || out.includes(id)); return N4FIX.concat(top, out.filter(id => !top.includes(id))); }
return N4FIX.concat(out);
}
const N4MUS = { lats: "Lats", sidedelts: "Side Delts", chest: "Chest", biceps: "Biceps", triceps: "Triceps", frontdelts: "Front Delts", reardelts: "Rear Delts",
upperback: "Upper Back", traps: "Traps", abs: "Abs", forearms: "Forearms", quads: "Quads", hams: "Hamstrings", glutes: "Glutes", calves: "Calves" };
const n4cpic = p => "pictures/cards/" + p + ".webp";
const N4PART = { waist: "Waist", chest: "Chest", arms: "Arms", shoulders: "Shoulders", thighs: "Thighs", calves: "Calves", neck: "Neck", forearms: "Forearms", glutes: "Hips" };
const N4MEAS0 = [{ id: "waist", n: "Waist", p: "waist", v: 30.7 }, { id: "chest", n: "Chest", p: "chest", v: 39.5 }, { id: "arms", n: "Arms", p: "arms", v: 14.2 },
{ id: "shoulders", n: "Shoulders", p: "shoulders", v: 47 }, { id: "thighs", n: "Thighs", p: "thighs", v: 22.4 }, { id: "calves", n: "Calves", p: "calves", v: 14.6 }];
const N4CONN = [["apple", "Apple Health"], ["fitbit", "Fitbit"], ["whoop", "WHOOP"], ["garmin", "Garmin"], ["oura", "Oura Ring"], ["polar", "Polar"], ["samsung", "Samsung Health"], ["amazfit", "Amazfit"]];
const N4NOTIF0 = { all: true, wo: true, woT: "6:30 AM", woD: "Mon to Sat", wi: true, wiT: "7:00 AM", rest: true, pb: true, wk: true, wkT: "Sunday, 8:00 PM" };
function n4c() {   // everything 14.8 keeps, with defaults filled in
const c = (S.settings && S.settings.n4) || {};
return {
prof: Object.assign({ name: "Nit Paudel", user: "nit", goal: "V-taper by July 2027" }, c.prof || {}),
dash: n4dash(c.dash, c.meas || N4MEAS0, c.lay), lay: N4LAY, lift: c.lift || "", look: c.look && typeof c.look === "object" ? c.look : {}, pause: Array.isArray(c.pause) ? c.pause : [],
mus: c.mus || ["lats", "sidedelts"], musAsked: !!c.musAsked,
body: Object.assign({ h: 176, bd: "", sex: "", w0: 0, wg: 72, unit: "in" }, c.body || {}),
meas: c.meas || N4MEAS0.map(x => Object.assign({}, x)),
notif: Object.assign({}, N4NOTIF0, c.notif || {}),
conn: c.conn || {},
goal: c.goal || 6, split: c.split || 6, rest: c.rest || 2, wkStart: c.wkStart || "sun", fb: c.fb || [],
app: Object.assign({ start: "dashboard", ask: false, recap: false, calm: false }, c.app || {}),   // 15.42: Settings, When NitFit opens and Less motion
};
}
function n4start(c) { const b = c.body, m = n4wmap(), d = Object.keys(m).filter(x => x <= N4TODAY).sort()[0]; return +b.w0 > 0 && (b.w0t || +b.w0 !== 63.4) ? +b.w0 : d ? m[d] : 0; }
function n4save(patch) { const c = n4c(); Object.assign(c, patch); addEvent("settings.upserted", { n4: c }); PGLOOK = false; }
const n4n = v => Number(v).toLocaleString("en-US");
const N4BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
const N4X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const N4CHV = '<span class="n4-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></span>';
const N4CHK = '<svg class="n4-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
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
function n4weekScore(t) { const d = n4thisWeek(t || N4TODAY).filter(x => x <= N4TODAY && !n7off(x) && ((N4DAY[x] || {}).s || (x === N4TODAY ? (typeof brainQueue === "function" ? brainQueue(x, 1)[0] : dayKeyFor(x)) : dayKeyFor(x)))); return d.length ? d.reduce((a, x) => a + ((N4DAY[x] || {}).f || 0), 0) / d.length : 0; }   // 15.32: rest days don't pull the week down
function n4scoreCard(h) {
const f = n4weekScore();
return h.replace(/<svg class="dsv[\s\S]*?<\/svg>/, n4dial(108, 21, f, "n4-k-score", true)).replace(/(<b class="n4-cc">)\d+(<i>)/, "$1" + Math.round(f * 100) + "$2");
}
let N4STOCK = {};
const N4DSEL = { sets: null, ex: null };
function n4dayBody(kind, still) {
const days = n4thisWeek(N4TODAY), recs = days.map(d => N4DAY[d]), sel = N4DSEL[kind];
const val = (r, d) => !r || d > N4TODAY ? 0 : kind === "sets" ? (r.s || 0) : (r.x || []).length;
const vals = days.map((d, i) => val(recs[i], d)), mx = Math.max(1, ...vals) * 1.1, ti = days.indexOf(N4TODAY);
let top;
if (sel == null) top = '<span class="n4-cs">This week</span><b class="n4-big n4-cc">' + vals.reduce((a, b) => a + b, 0) + "</b>";
else { const d = n4dt(days[sel]); top = '<span class="n4-cs">' + N4WD[d.getDay()].slice(0, 3) + " " + d.getDate() + " " + N4MON[d.getMonth()].slice(0, 3) + '</span><b class="n4-big n4-cc">' + (vals[sel] || "Rest") + "</b>"; }
const cols = vals.map((v, i) => '<i data-a="n4dbar" data-c="' + kind + '" data-i="' + i + '" class="' + (sel != null && sel !== i ? "n4-dim" : "") + '">' + (v ? '<em style="height:' + Math.round(v / mx * 100) + '%"></em>' : "") + "</i>").join("");
const lab = n4wl().split("").map((l, i) => '<span class="' + (i === sel ? "n4-sel" : i === ti && sel == null ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>").join("");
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
(typeof N6IDS !== "undefined" && N6IDS || c.dash).forEach(id => { const html = id === "sets" || id === "ex" ? n4dayCard(id) : id === "score" && stock.score ? n4scoreCard(stock.score) : id === "weighin" ? N6CARD.weighin() : stock[id] != null ? stock[id] : n4card(id, c);
out += html.replace(/^(\s*<(?:a|div|h2)\b)/, '$1 data-cid="' + id + '"'); });
let t = h.slice(j); if (typeof N6IDS === "undefined" || !N6IDS) t = t.replace("</div>", '</div><button class="n7-ed" data-a="n4edit">Edit Dashboard</button>');
return h.slice(0, i + 19) + out + t;
}
function n4wkmini(vals, ti) {
const mx = Math.max(1, ...vals) * 1.1;
return '<div class="n4-wk"><div class="n4-wp">' + vals.map(v => "<i>" + (v ? '<em style="height:' + Math.round(v / mx * 100) + '%"></em>' : "") + "</i>").join("")
+ '</div><div class="n4-wx">' + n4wl().split("").map((l, k) => "<span" + (k === ti ? ' class="n4-on"' : k > ti ? ' class="n4-ft"' : "") + ">" + l + "</span>").join("") + "</div></div>";
}
function n4thisWeek(t) { const m0 = n4mon0(t || N4TODAY); return [...Array(7)].map((_, k) => n4add(m0, k)); }
function n4sleep(d) { if (d > N4TODAY) return 0; const gs = typeof n4ghDay === "function" && n4ghDay(d); if (gs && gs.sl) return gs.sl / 60; let a = (+d.replace(/-/g, "") * 7919) >>> 0; a = (a * 1664525 + 1013904223) >>> 0; return 6.1 + (a / 4294967296) * 2.1; }
function n4musWk(k) { const P = N4P["n4m_" + k], R = P && P.i.ranges; return R ? +((R[n4c().wkStart === "mon" ? "W_m" : "W"] || {}).value) || 0 : 0; }
function n4card(id, c) {
const card = (k, act, title, sub, inner) => '<a class="n4-card n4-mini n4-ins ' + k + '" ' + act + '><b class="n4-ct">' + title + "</b>" + N4CHV + (sub ? '<span class="n4-cs">' + sub + "</span>" : "") + inner + "</a>";
if (id.startsWith("m-")) {
const k = id.slice(2), n = n4fmt(n4musWk(k));
return card("n4-k-body", 'data-a="n4soon"', N4MUS[k] || k, "This week", '<img class="n4-bodyc" src="pictures/cards/' + k + '.webp" alt=""><b class="n4-big n4-cc">' + n + "</b>");
}
if (id.startsWith("b-")) {
const m = c.meas.find(x => x.id === id.slice(2)); if (!m) return "";
return card("n4-k-body", 'data-a="n4go" data-k="n4body"', esc(m.n), "Latest", '<img class="n4-bodyc" src="' + n4cpic(N4PART[m.p] ? m.p : "waist") + '" alt=""><b class="n4-big n4-cc">'
+ (m.v ? (+m.v).toFixed(1) : "--") + (m.v ? "<small>" + c.body.unit + "</small>" : "") + "</b>");
}
return "";
}
let N4PS = null;                                   // the views on the sheet, top one last: ["root", "rec"]; null = closed
let N4PSRET = null;                                // a page was opened from the sheet: Back opens the sheet again on these views
const N4MAILK = "nitfit:email";
const n4mail = () => { try { return localStorage.getItem(N4MAILK) || ""; } catch (_) { return ""; } };
function n4avatar(size) {
const c = n4c(), av = S.settings.avatar, ini = (c.prof.name.trim().slice(0, 2) || "N").toUpperCase();   // "NI", as before
return '<span class="n4-pav" style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * .4) + 'px">' + (av ? '<img src="' + av + '" alt="">' : esc(ini)) + "</span>";
}
const n4dtxt = d => { const x = n4dt(d); return x.getDate() + " " + N4MON[x.getMonth()].slice(0, 3) + (x.getFullYear() !== n4dt(N4TODAY).getFullYear() ? " " + x.getFullYear() : ""); };
const n4wkOf = k => { const a = n4add(n4mon0(N4TODAY), -7 * k); return [...Array(7)].map((_, i) => n4add(a, i)); };   // 0 = this week, 1 = last week
const n4done = ses => ses.filter(s => sessionSets(s.id).length);
const n4push = (t, val, v) => n4row(t, val, "n4psGo", { attr: ' data-v="' + v + '"' }), n4open = (t, val, k, r) => n4row(t, val, "n4psPage", { attr: ' data-k="' + k + '"' + (r ? ' data-r="' + r + '"' : "") });
const n4recs = () => { const B = n4hist().best; return Object.keys(B).filter(n => B[n].kg > 0).map(n => ({ n, d: B[n].d, kg: B[n].kg })).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.kg - a.kg); };
function n4miles() {
const S0 = finSessions(), H = n4hist(), W = Object.keys(n4wmap()).filter(d => d <= N4TODAY).sort();
const at = (steps, list) => { const got = steps.filter(n => list.length >= n).map(n => [n, list[n - 1]]), nx = steps.find(n => list.length < n); return { got, nx, left: nx ? nx - list.length : 0 }; };
const sets = []; H.days.forEach(d => { for (let i = 0; i < H.day[d]; i++) sets.push(d); });
let run = [], best = []; if (H.days.length) for (let w = n4mon0(H.days[0]); w <= N4TODAY; w = n4add(w, 7)) { const e = n4add(w, 6), l = H.days.filter(d => d >= w && d <= e); if (l.length) { run.push(l[0]); if (run.length > best.length) best = run.slice(); } else run = []; }
return [["Workouts", "workouts", at([1, 10, 25, 50, 100, 150, 200, 250, 300, 400, 500, 750, 1000], S0.map(s => s.d))], ["Sets", "sets", at([100, 500, 1000, 2500, 5000, 7500, 10000, 15000, 20000], sets)],
["Weeks in a row with a workout", "weeks", at([4, 8, 12, 26, 39, 52, 78, 104], best)], ["Weigh-ins", "weigh-ins", at([10, 50, 100, 200, 300, 365, 500, 730], W)]];
}
const N4PSP = {
root: ["Account", () => {
const c = n4c(), H = n4hist(), ses = finSessions(), m = n4wmap(), lw = Object.keys(m).filter(d => d <= N4TODAY).sort().pop(), wk = new Set(n4done(lvSes(n4wkOf(0))).map(s => s.d)).size, since = H.days[0], got = n4miles().reduce((a, x) => a + x[2].got.length, 0);
const sub = n4mail() || (since ? "Lifting since " + N4MON[+since.slice(5, 7) - 1] + " " + since.slice(0, 4) : "Tap to add your details");
return '<div class="n4-sgp"><button class="n4-pame" data-a="n4psGo" data-v="me">' + n4avatar(56) + '<span class="n4-st">' + esc(c.prof.name) + "<small>" + esc(sub) + "</small></span>" + N4RCH + "</button></div>"
+ n4grp(n4open("Settings", "", "n4set"))
+ n4grp(n4open("Workouts", n4n(ses.length), "n4workouts", "Y") + n4open("Sets", n4n(H.sets), "n4sets", "Y") + n4push("Personal records", n4n(n4recs().length), "rec") + n4push("Milestones", n4n(got), "mile"), "All time")
+ n4grp(n4open("Weekly goal", wk + " of " + lvPl(c.goal, "day"), "n4goal") + n4push("Last week", lvPl(n4done(lvSes(n4wkOf(1))).length, "workout"), "week") + n4open("Goal weight", c.body.wg ? (lw ? m[lw].toFixed(1) + " of " : "") + n4fmt(c.body.wg) + " kg" : "Add", "n4body"))
+ n4grp(n4row("Share my training", "", "n4share", { blue: true }) + n4row("Save a backup file", "", "exportFile", { blue: true }));
}],
me: ["Your details", () => { const p = n4c().prof;
const f = (l, k, v, more) => '<label class="n4-sr n4-pfl"><span>' + l + '</span><input data-pf="' + k + '" value="' + esc(v) + '" ' + more + "></label>";
return '<button class="n4-paph" data-a="pickAvatar">' + n4avatar(104) + "<span>" + (S.settings.avatar ? "Change photo" : "Add a photo") + "</span></button>"
+ n4grp(f("Name", "name", p.name, 'placeholder="Your name" autocomplete="off" maxlength="40"') + f("Goal", "goal", p.goal, 'placeholder="What you train for" autocomplete="off" maxlength="60"'))
+ n4grp(f("Email", "mail", n4mail(), 'type="email" inputmode="email" placeholder="Add" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80"'), "", "Shown under your name. It stays on this iPhone and is never in a backup."); }],
rec: ["Personal records", () => { const R = n4recs();
return R.length ? '<p class="n4-sgh">Newest first</p><div class="n4-sgp">' + R.map(x => n4row(esc(x.n), n4fmt(x.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(x.n) + '"', sub: n4dtxt(x.d) })).join("") + '</div><p class="n4-sgf">The heaviest weight you have lifted on each exercise, and the day you first did it.</p>'
: '<p class="n4-pno">Your heaviest lift on every exercise shows up here.</p>'; }],
mile: ["Milestones", () => n4miles().map(([t, u, x]) => n4grp((x.nx ? n4row(x.nx === 1 ? "First workout" : n4n(x.nx) + " " + u, n4n(x.left) + " to go", null) : "") + x.got.slice(-4).reverse().map(g => n4row(g[0] === 1 ? "First workout" : n4n(g[0]) + " " + u, n4dtxt(g[1]), null)).join(""), t)).join("")],
week: ["Last week", () => {
const ds = n4wkOf(1), pv = n4wkOf(2), ses = n4done(lvSes(ds)), x = lvMonSum(ses), y = lvMonSum(n4done(lvSes(pv))), m = n4wmap(), w = lvMean(m, ds), w0 = lvMean(m, pv), df = w != null && w0 != null ? Math.round((w - w0) * 10) / 10 : null;
const nr = n4recs().filter(r => ds.includes(r.d)), hm = v => v >= 60 ? Math.floor(v / 60) + " h" + (v % 60 ? " " + v % 60 + " min" : "") : v + " min", ch = (a, b, u) => a === b ? "Same as the week before" : Math.abs(a - b) + " " + (u || "") + (a > b ? "more" : "less") + " than the week before";
let h = '<p class="n4-sgh">' + lvSpan(ds) + '</p><div class="n4-sgp">' + n4row("Workouts", n4n(ses.length), null, { sub: ch(ses.length, n4done(lvSes(pv)).length) }) + n4row("Sets", n4n(x.sets), null, { sub: ch(x.sets, y.sets) }) + n4row("Time trained", hm(Math.round(ses.reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0))), null)
+ n4row("Average weight", w == null ? "--" : w.toFixed(1) + " kg", null, df == null ? {} : { sub: df > 0 ? "Up " + df.toFixed(1) + " kg" : df < 0 ? "Down " + (-df).toFixed(1) + " kg" : "Same as the week before" }) + "</div>";
if (nr.length) h += '<p class="n4-sgh">New records</p><div class="n4-sgp">' + nr.map(r => n4row(esc(r.n), n4fmt(r.kg) + " kg", "n4psRec", { attr: ' data-x="' + esc(r.n) + '"' })).join("") + "</div>";
if (ses.length) h += '<p class="n4-sgh">Workouts</p><div class="n4-sgp">' + ses.slice().reverse().map(s => n4row(N4WD[n4dt(s.d).getDay()], lvPl(sessionSets(s.id).filter(z => !z.w).length, "set"), "n4psSes", { attr: ' data-id="' + esc(s.id) + '"', sub: esc(s.name || "") })).join("") + "</div>";
return h; }] };
function n4psDraw(dir) {
const root = $("#n4ps"); if (!root || !N4PS) return; const v = N4PS[N4PS.length - 1], inn = $(".n4-psin", root), P = N4PSP[v];
$(".n4-psh", root).innerHTML = N4PS.length > 1 ? '<button class="n4-circ" data-a="n4psBack" aria-label="Back">' + N4BACK + "</button><b>" + P[0] + "</b><span></span>" : '<button class="n4-circ" data-a="n4psClose" aria-label="Close">' + N4X + "</button><b>" + P[0] + "</b><span></span>";
inn.innerHTML = '<div class="n4-psv" data-v="' + v + '">' + P[1]() + "</div>"; inn.scrollTop = 0;
if (dir && inn.firstChild.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) [inn.firstChild, $(".n4-psh b", root)].forEach((e, i) => e.animate([{ transform: "translateX(" + dir * (i ? 40 : 90) + "px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" }));
}
function n4psOpen(views) {
let root = $("#n4ps");
if (!root) {
root = document.createElement("div"); root.id = "n4ps";
root.innerHTML = '<div class="n4-psscrim" data-a="n4psClose"></div><div class="n4 n4-pssheet"><div class="n4-psh"></div><div class="n4-psin"></div></div>';
document.body.appendChild(root); n4psDrag(root); void root.offsetHeight;
}
N4PS = Array.isArray(views) ? views : ["root"]; N4PSRET = null; n4psDraw(0); const sh = $(".n4-pssheet", root); sh.style.transition = ""; sh.style.transform = "translateY(0)"; root.classList.add("on"); haptic();
}
function n4psClose() {
const root = $("#n4ps"); if (!root || !N4PS) return; n4psKeep(); const sh = $(".n4-pssheet", root);
sh.style.transition = ""; sh.style.transform = "translateY(110%)"; root.classList.remove("on"); N4PS = null;
}
function n4psKeep() {
const f = [...document.querySelectorAll("#n4ps [data-pf]")]; if (!f.length) return; const v = {}; f.forEach(i => { v[i.dataset.pf] = i.value.trim(); });
try { v.mail ? localStorage.setItem(N4MAILK, v.mail) : localStorage.removeItem(N4MAILK); } catch (_) {}
const p = n4c().prof, name = v.name || p.name; if (name !== p.name || v.goal !== p.goal) { n4save({ prof: Object.assign({}, p, { name, goal: v.goal }) }); if (!PAGE) render(); }
}
document.addEventListener("change", e => { if (e.target.matches && e.target.matches("#n4ps [data-pf]")) n4psKeep(); });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches && e.target.matches("#n4ps [data-pf]")) e.target.blur(); });
function n4psDrag(root) {
const sh = $(".n4-pssheet", root), inn = $(".n4-psin", sh); let y0 = null, x0 = 0, dy = 0, head = false, t0 = 0, go = false;
sh.addEventListener("touchstart", e => { head = !!e.target.closest(".n4-psh"); if (e.target.closest("input") || !head && inn.scrollTop > 0) { y0 = null; return; } y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; t0 = Date.now(); go = false; }, { passive: true });
sh.addEventListener("touchmove", e => {
if (y0 == null) return; dy = e.touches[0].clientY - y0;
if (!go) { if (dy < -3 && !head || Math.abs(e.touches[0].clientX - x0) > Math.abs(dy) + 4) { y0 = null; return; } if (dy < 6) return; go = true; }
sh.style.transition = "none"; sh.style.transform = "translateY(" + Math.max(0, dy) + "px)"; if (e.cancelable) e.preventDefault();
}, { passive: false });
const up = () => { if (y0 == null) return; y0 = null; if (!go) return; sh.style.transition = ""; if (dy > 130 || dy / Math.max(1, Date.now() - t0) > .8 && dy > 30) n4psClose(); else sh.style.transform = "translateY(0)"; };
sh.addEventListener("touchend", up); sh.addEventListener("touchcancel", up);
}
ACT.n4acct = () => n4psOpen();
ACT.n4psClose = () => n4psClose();
ACT.n4psGo = el => { if (!N4PS) return; haptic(); N4PS.push(el.dataset.v); n4psDraw(1); };
ACT.n4psBack = () => { if (!N4PS || N4PS.length < 2) return n4psClose(); haptic(); n4psKeep(); N4PS.pop(); n4psDraw(-1); };
const n4psLeave = f => { const v = N4PS; haptic(); n4psClose(); f(); N4PSRET = PAGE ? v : null; };   // open a page from the sheet
ACT.n4psPage = el => n4psLeave(() => { const k = el.dataset.k; if (el.dataset.r && N4P[k]) { const st = n4st(k); st.r = el.dataset.r; st.pick = null; } openPage({ kind: k }); });
ACT.n4psRec = el => n4psLeave(() => ACT.n4exd(el));
ACT.n4psSes = el => n4psLeave(() => ACT.wlogOpen(el));
ACT.n4set = () => n4psLeave(() => openPage({ kind: "n4set" }));
ACT.n4share = () => {
const c = n4c(), H = n4hist(), t = c.prof.name + " on NitFit: " + lvPl(finSessions().length, "workout") + ", " + lvPl(H.sets, "set") + ", " + lvPl(H.streak, "week") + " in a row.";
if (navigator.share) navigator.share({ title: c.prof.name, text: t }).catch(() => {});
else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Copied to share"), () => toast(t));
};
{ const b = ACT.pageBack; ACT.pageBack = function () { const r = b.apply(this, arguments); if (!PAGE && N4PSRET) n4psOpen(N4PSRET); return r; }; }
{ const _rp = renderPage; renderPage = function () { if (!PAGE && N4PSRET) { const v = N4PSRET; setTimeout(() => { if (N4PSRET === v && !PAGE) N4PSRET = null; }, 0); } return _rp.apply(this, arguments); }; }   // left the page another way (a tab): forget the sheet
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
let b = n4grp(n4row("Notifications", n.all ? "On" : "Off", "n4go", { attr: ' data-k="n4notif"', valBlue: true }) + n4row("Customize Dashboard", "", "n4edit"));
b += n4grp(n4row("Body details", c.body.h + " cm", "n4go", { attr: ' data-k="n4body"' }) + n4row("Muscles", c.mus.map(k => N4MUS[k]).slice(0, 2).join(", ") + (c.mus.length > 2 ? " +" + (c.mus.length - 2) : ""), "n4go", { attr: ' data-k="n4mus"' })
+ n4row("Weekly goal", c.goal + " days", "n4go", { attr: ' data-k="n4goal"' }) + n4row("Training split", c.split + " days", "n4go", { attr: ' data-k="n4split"' }) + n4row("Rest timer", c.rest + " min", "n4go", { attr: ' data-k="n4rest"' }));
b += n4grp(n4row("Workout logging", "", "n4go", { attr: ' data-k="n4wlog"' }) + n4row("Units", "kg and " + (c.body.unit === "cm" ? "cm" : "inches"), "n4units") + n4row("Week starts on", c.wkStart === "mon" ? "Monday" : "Sunday", "n4wkst"));
const tg = (k, l, sub) => n4row(l, "", null, { sub, right: n4tog(c.app[k], "n4apptog", k) });
b += n4grp(n4row("Open on", N4STARTS.find(x => x[0] === c.app.start)[1], "n4start") + tg("ask", "Morning weigh-in", "The ruler comes up by itself before noon until today's weight is in") + tg("recap", "Weekly recap", "Last week in numbers, the first time you open NitFit in a new week"), "When NitFit opens");
b += n4grp(tg("calm", "Less motion", "Pages, graphs and rings are just there, with no moving in") + n4row("Real weather", "", null, { sub: "Clouds, rain and snow on Weigh-in. It asks for your location once, only to about 10 km, and keeps it on this phone", right: '<button class="n4-tg' + (n6won() ? " n4-on" : "") + '" data-a="n6wtog" aria-label="Switch"></button>' }), "Look", "Weather data by Open-Meteo.com, CC BY 4.0");
c.conn.fitbit = typeof n4gh === "function" && !!n4gh().on;
const top2 = N4CONN.filter(x => x[0] === "whoop" || x[0] === "apple"), more = N4CONN.filter(x => !top2.includes(x) && c.conn[x[0]]).length;
b += n4grp(top2.map(x => n4row(x[1], c.conn[x[0]] ? "Connected" : "", "n4conn", { attr: ' data-k="' + x[0] + '"', right: c.conn[x[0]] ? N4RCH : '<span class="n4-cbtn">Connect</span>' })).join("")
+ n4row("More apps to connect", more ? more + " connected" : "", "n4go", { attr: ' data-k="n4conns"' }), "Connections", "Tap Connect and NitFit starts reading your steps, sleep and heart rate.");
b += n4grp(n4row("Back up my data", "", "backup", { blue: true, sub: esc(st.t || "") }) + n4row("Save a backup file", "", "exportFile", { blue: true }) + n4row("Load a backup file", "", "importFile", { blue: true })
+ n4row("Export to a spreadsheet", "", "n4csv", { blue: true }) + n4row("Storage", "", "n4go", { attr: ' data-k="n4sto"' })
+ n4row("Delete account", "", "n4del", { blue: true }), "Your data");
b += n4grp(n4row("Check for a new version", APP_VERSION, "n4upd", { blue: true }) + n4row("Send feedback", "", "n4go", { blue: true, attr: ' data-k="n4fb"' }));
b += n4foot();
return n4pg("n4set", "Settings", b);
};
const N4STARTS = [["dashboard", "Home"], ["workout", "Workout"], ["levels", "Progress"]];
ACT.n4start = () => { const cur = n4c().app.start;
n4openSheet("Open NitFit on", "", '<div class="n4-pk1">' + N4STARTS.map(x => '<button class="n4-sr" data-a="n4startset" data-v="' + x[0] + '"><span class="n4-st">' + x[1] + "</span>" + (cur === x[0] ? N4CHK : "") + "</button>").join("") + "</div>"); };
ACT.n4startset = el => { const c = n4c(); n4save({ app: Object.assign(c.app, { start: el.dataset.v }) }); haptic(); closeSheet(); renderPage(true); };
ACT.n4apptog = el => { const c = n4c(), k = el.dataset.k; c.app[k] = !c.app[k]; n4save({ app: c.app }); n4calm(); haptic(); renderPage(true); };
{ const mm = window.matchMedia.bind(window); window.matchMedia = q => { const r = mm(q); return /prefers-reduced-motion: *reduce/.test(q) && document.documentElement.classList.contains("n4calm") ? { matches: true, media: q, addEventListener() {}, removeEventListener() {} } : r; }; }
function n4calm() { document.documentElement.classList.toggle("n4calm", !!n4c().app.calm); }
function n4boot() { const a = n4c().app; n4calm(); if (N4STARTS.some(x => x[0] === a.start)) TAB = a.start; setTimeout(n4greet, 1100); }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") setTimeout(n4greet, 700); });
function n4greet() {
if (document.visibilityState !== "visible" || PAGE || SHEET || N4PS || $("#n4cal") || $("#e6") || $("#e6h") || $("#e6a") || activeSession()) return;
const a = n4c().app, t = today(), h = new Date().getHours(), was = k => { try { return localStorage.getItem(k); } catch (_) { return t; } }, now = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
if (a.ask && h >= 4 && h < 12 && !S.weights[t] && was("nitfit:asked") !== t) { now("nitfit:asked", t); return ACT.n4wlog(); }
const w = n4mon0(t); if (a.recap && was("nitfit:recap") !== w && n4done(lvSes(n4wkOf(1))).length) { now("nitfit:recap", w); n4psOpen(["root", "week"]); }
}
ACT.n4csv = () => n4openSheet("Export to a spreadsheet", "", '<div class="n4-pk1">' + [["sets", "Workouts", lvPl(n4hist().sets, "set")], ["kg", "Weigh-ins", lvPl(Object.keys(n4wmap()).length, "day")]].map(x => '<button class="n4-sr" data-a="n4csvgo" data-v="' + x[0] + '"><span class="n4-st">' + x[1] + "</span><em>" + x[2] + "</em></button>").join("")
+ '</div><p class="hint" style="margin-top:12px">Makes a file that opens in Numbers, Excel or Google Sheets.</p>');
function n4csvText(k) {
const q = v => { v = v == null ? "" : String(v); if (/^[=+@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }, L = [];
if (k === "kg") { const m = n4wmap(); L.push(["Date", "Weight (kg)"]); Object.keys(m).sort().forEach(d => L.push([d, m[d]])); }
else { L.push(["Date", "Workout", "Exercise", "Set", "Weight (kg)", "Reps", "Partial reps", "Reps left"]);
finSessions().forEach(s => { const no = {}; sessionSets(s.id).filter(x => !x.w).forEach(x => { no[x.exId] = (no[x.exId] || 0) + 1; L.push([s.d, s.full || s.name || "", lvExName(x.exId), no[x.exId], x.kg || 0, x.reps, x.p || 0, x.rir == null ? "" : x.rir]); }); }); }
return "\ufeff" + L.map(r => r.map(q).join(",")).join("\r\n") + "\r\n";
}
ACT.n4csvgo = async el => {
const k = el.dataset.v, name = "nitfit-" + (k === "kg" ? "weigh-ins" : "workouts") + "-" + today() + ".csv", f = new File([n4csvText(k)], name, { type: "text/csv" }); haptic();
try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return closeSheet(); } } catch (e) { if (e && e.name === "AbortError") return; }
const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); closeSheet();
};
let N4STO = null;
N4V.n4sto = () => {
const st = syncStatus(), o = N4STO || {}, days = Object.keys(n4wmap()).length, first = n4hist().days[0];
if (!N4STO) n4stoRead();
return n4pg("n4sto", "Storage", n4grp(n4row("Workouts", n4n(finSessions().length), null) + n4row("Sets", n4n(n4hist().sets), null) + n4row("Weigh-ins", n4n(days), null) + (first ? n4row("First workout", n4dtxt(first), null) : ""), "Saved on this iPhone")
+ n4grp(n4row("Space used", o.mb == null ? "" : o.mb < .1 ? "Under 0.1 MB" : o.mb.toFixed(1) + " MB", null) + n4row("Kept when space runs low", o.keep == null ? "" : o.keep ? "Yes" : "No", null) + (o.keep === false ? n4row("Ask iPhone to keep it", "", "n4stokeep", { blue: true }) : ""), "", "NitFit lives on this iPhone. Deleting the app from your Home Screen deletes this log too, so save a backup first.")
+ n4grp(n4row("Backup", esc(st.t || ""), null) + n4row("Save a backup file", "", "exportFile", { blue: true })));
};
async function n4stoRead() {
const o = {}; try { const e = await navigator.storage.estimate(); o.mb = (e.usage || 0) / 1048576; } catch (_) {} try { o.keep = await navigator.storage.persisted(); } catch (_) {}
N4STO = o; if (PAGE && PAGE.kind === "n4sto") renderPage(true);
}
ACT.n4stokeep = async () => { let y = false; try { y = await navigator.storage.persist(); } catch (_) {} haptic(); toast(y ? "Your log is kept" : "iPhone said no for now. Keep a backup file"); N4STO = null; if (PAGE && PAGE.kind === "n4sto") renderPage(true); };
ACT.n4upd = async el => {
const em = el && el.querySelector("em"), say = t => { if (em) em.textContent = t; }; haptic(); say("Checking");
try { if ("serviceWorker" in navigator) { const r = await navigator.serviceWorker.getRegistration(); if (r) r.update().catch(() => {}); }
const t = await (await fetch("index.html?nfcheck=" + Date.now(), { cache: "no-store" })).text(), m = /app\.([0-9a-f]{10})\.js/.exec(t), cur = [...document.scripts].map(s => /app\.([0-9a-f]{10})\.js/.exec(s.src)).find(Boolean);
if (!m || !cur) throw 0; if (m[1] === cur[1]) { say("Up to date"); return toast("You have the newest NitFit"); }
if (activeSession()) { say("New version"); return toast("A new version is ready. Finish your workout first"); }
say("Updating"); setTimeout(() => location.reload(), 500);
} catch (_) { say(APP_VERSION); toast("Could not check. Are you online?"); }
};
const N4SOC = [
["linkedin", "LinkedIn", "https://linkedin.com/in/nitpaudel", '<rect width="24" height="24" rx="5" fill="#0A66C2"/><path fill="#fff" d="M6.2 9.4h2.6V18H6.2zM7.5 5.3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM10.4 9.4h2.5v1.2h.04c.35-.66 1.2-1.36 2.47-1.36 2.64 0 3.13 1.74 3.13 4V18h-2.6v-4.2c0-1 0-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.2V18h-2.6z"/>'],
["x", "X", "https://x.com/nitpaudel", '<rect width="24" height="24" rx="5" fill="#000"/><path fill="#fff" d="M15.9 5.5h2.2l-4.8 5.5 5.6 7.5h-4.4l-3.5-4.5-4 4.5H4.8l5.1-5.9L4.5 5.5h4.5l3.1 4.1zm-.8 11.7h1.2L8.9 6.7H7.6z"/>'],
["instagram", "Instagram", "https://instagram.com/nitpaudel", '<defs><radialGradient id="n4ig" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#fdf497"/><stop offset=".05" stop-color="#fdf497"/><stop offset=".45" stop-color="#fd5949"/><stop offset=".6" stop-color="#d6249f"/><stop offset=".9" stop-color="#285AEB"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#n4ig)"/><rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4.2" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="16.2" cy="7.8" r="1" fill="#fff"/>']];
function n4foot() {
return '<div class="n4-foot"><div class="n4-soc">' + N4SOC.map(x => '<button data-a="n4link" data-u="' + x[2] + '" aria-label="' + x[1] + '"><svg viewBox="0 0 24 24">' + x[3] + "</svg></button>").join("")
+ '</div><p>Built by Nit Paudel</p><p class="n4-copy">Version ' + APP_VERSION + '</p><p class="n4-copy">© ' + new Date().getFullYear() + " NitFit. All rights reserved.</p></div>";
}
ACT.n4link = el => { haptic(); window.open(el.dataset.u, "_blank", "noopener"); };
ACT.n4wkst = () => {
const cur = n4c().wkStart;
n4openSheet("Week starts on", "", '<div class="n4-pk1">' + [["sun", "Sunday"], ["mon", "Monday"]].map(x => '<button class="n4-sr" data-a="n4wkset" data-v="' + x[0] + '"><span class="n4-st">' + x[1] + "</span>" + (cur === x[0] ? N4CHK : "") + "</button>").join("")
+ '</div><p class="hint" style="margin-top:12px">Every week on your Dashboard, graphs and calendars starts on this day.</p>');
};
ACT.n4wkset = el => { n4save({ wkStart: el.dataset.v }); N4HIST = null; haptic(); closeSheet(); renderPage(true); };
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
ACT.n4del = () => n4openSheet("Delete account", "", '<p class="hint">This would remove every workout, weigh-in and setting from this iPhone and from your backup. It can\'t be undone.</p>'
+ '<p class="hint" style="margin-top:10px">While NitFit is being tested, delete is switched off so your data stays safe.</p><button class="big soft" style="margin-top:14px" data-a="closeSheet">OK</button>');
function n4choice(k, title, key, list, unit, foot) {
const cur = n4c()[key];
return n4pg(k, title, n4grp(list.map(v => '<button class="n4-sr" data-a="n4pickv" data-key="' + key + '" data-v="' + v + '"><span class="n4-st">' + v + " " + unit + "</span>" + (v === cur ? N4CHK : "") + "</button>").join(""), "", foot));
}
N4V.n4goal = () => n4choice("n4goal", "Weekly goal", "goal", [3, 4, 5, 6, 7], "days", "How many days you want to train each week.");
N4V.n4split = () => n4choice("n4split", "Training split", "split", [3, 4, 5, 6], "days a week", "Push, pull and legs, repeated over your training days.");
N4V.n4rest = () => n4choice("n4rest", "Rest timer", "rest", [1, 1.5, 2, 2.5, 3], "min", "Starts by itself when you finish a set.");
ACT.n4pickv = el => { n4save({ [el.dataset.key]: +el.dataset.v }); haptic(); renderPage(true); };
N4V.n4mus = () => { const c = n4c();
return n4pg("n4mus", "Muscles you track", n4grp(Object.keys(N4MUS).map(k => '<button class="n4-sr n4-thr" data-a="n4mtog" data-k="' + k + '"><img src="pictures/cards/' + k + '.webp" alt=""><span class="n4-st">' + N4MUS[k] + "</span>" + (c.mus.includes(k) ? N4CHK : "") + "</button>").join(""), "",
"Each muscle you track gets a card on your Dashboard with its sets this week.")); };
function n4mtoggle(k) {
const c = n4c(), on = c.mus.includes(k), id = "m-" + k;
c.mus = on ? c.mus.filter(x => x !== k) : c.mus.concat(k);
if (on) c.dash = c.dash.filter(x => x !== id);
else if (!c.dash.includes(id)) { const j = c.dash.lastIndexOf(c.dash.filter(x => x.startsWith("m-")).pop()); c.dash.splice(j >= 0 ? j + 1 : c.dash.length, 0, id); }
n4save({ mus: c.mus, dash: c.dash });
}
ACT.n4mtog = el => { n4mtoggle(el.dataset.k); haptic(); renderPage(true); };
N4V.n4body = () => {
const c = n4c(), b = c.body, u = b.unit;
let h = n4grp(n4row("Height", b.h ? b.h + " cm" : "Add", "n4bset", { attr: ' data-k="h"' }) + n4row("Birthday", b.bd || "Add", "n4bset", { attr: ' data-k="bd"' }) + n4row("Sex", b.sex || "Add", "n4bset", { attr: ' data-k="sex"' }));
h += n4grp(n4row("Starting weight", n4start(c) ? n4fmt(n4start(c)) + " kg" : "Add", "n4bset", { attr: ' data-k="w0"' }) + n4row("Goal weight", b.wg ? b.wg + " kg" : "Add", "n4bset", { attr: ' data-k="wg"' }), "Weight", "Your latest weight comes from your last weigh-in.");
h += n4grp(c.meas.map(m => n4row(esc(m.n), m.v ? (+m.v).toFixed(1) + " " + u : "Add", "n4mset", { attr: ' data-id="' + m.id + '"' })).join("") + n4row("Add a measurement", "", "n4madd", { blue: true }), "Measurements",
"These stay on your iPhone. Each one can be a card on your Dashboard.");
return n4pg("n4body", "Body details", h);
};
ACT.n4bset = el => {
const k = el.dataset.k, b = n4c().body, L = { h: ["Height", "cm"], w0: ["Starting weight", "kg"], wg: ["Goal weight", "kg"] };
if (k === "sex") return n4openSheet("Sex", "", '<div class="n4-pk1">' + ["Male", "Female", "Prefer not to say"].map(o => '<button class="n4-sr" data-a="n4bpick" data-k="sex" data-v="' + o + '"><span class="n4-st">' + o + "</span>" + (b.sex === o ? N4CHK : "") + "</button>").join("") + "</div>");
if (k === "bd") return n4openSheet("Birthday", "", '<div class="n4-ed"><label>Birthday<input id="n4bv" type="date" value="' + esc(b.bdIso || "") + '"></label><button class="n4-edsave" data-a="n4bsave" data-k="bd">Save</button></div>');
n4openSheet(L[k][0], "", '<div class="n4-ed"><label>' + L[k][0] + " (" + L[k][1] + ')<input id="n4bv" inputmode="decimal" value="' + ((k === "w0" ? n4start(n4c()) : b[k]) || "") + '"></label><button class="n4-edsave" data-a="n4bsave" data-k="' + k + '">Save</button></div>');
setTimeout(() => { const i = $("#n4bv"); if (i) i.focus(); }, 350);
};
ACT.n4bpick = el => { const c = n4c(); c.body[el.dataset.k] = el.dataset.v; n4save({ body: c.body }); haptic(); closeSheet(); renderPage(true); };
ACT.n4bsave = el => {
const k = el.dataset.k, v = $("#n4bv").value.trim(), c = n4c();
if (k === "bd") { if (!v) return closeSheet(); const p = v.split("-"); c.body.bdIso = v; c.body.bd = +p[2] + " " + N4MON[+p[1] - 1].slice(0, 3) + " " + p[0]; }
else { const x = parseFloat(v.replace(",", ".")); if (!(x > 0)) return toast("Type a number"); c.body[k] = Math.round(x * 10) / 10; if (k === "w0") c.body.w0t = 1; }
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
+ Object.keys(N4PART).map((p, i) => '<button class="n4-part' + (i ? "" : " n4-on") + '" data-a="n4mpart" data-p="' + p + '"><img src="' + n4cpic(p) + '" alt=""><span>' + N4PART[p] + "</span></button>").join("")
+ '</div><button class="n4-edsave" data-a="n4maddsave">Add</button></div>');
};
ACT.n4mpart = el => { $$("#sheet .n4-part").forEach(b => b.classList.toggle("n4-on", b === el)); const n = $("#n4mn"); if (n && !n.value) n.placeholder = N4PART[el.dataset.p]; };
ACT.n4maddsave = () => {
const on = $("#sheet .n4-part.n4-on"), p = on ? on.dataset.p : "waist", n = $("#n4mn").value.trim() || N4PART[p], c = n4c();
c.meas.push({ id: "x" + Date.now().toString(36), n, p, v: 0 }); n4save({ meas: c.meas }); haptic(); closeSheet(); renderPage(true); toast(n + " added");
};
function n4askMuscles() {
const c = n4c(); let seen = false; try { seen = localStorage.getItem("nitfit:musAsked") === "1"; } catch (_) {}
if (c.musAsked || seen || SHEET || PAGE) return;
try { localStorage.setItem("nitfit:musAsked", "1"); } catch (_) {}
n4save({ musAsked: true });
n4openSheet("Which muscles do you want to track?", "Each one gets a card with its sets this week. You can change this any time in Settings.",
'<div class="n4-mgrid">' + Object.keys(N4MUS).map(k => '<button class="n4-mgc' + (c.mus.includes(k) ? " n4-on" : "") + '" data-a="n4mgt" data-k="' + k + '"><img src="pictures/cards/' + k + '.webp" alt=""><span>' + N4MUS[k] + "</span>" + N4CHK + "</button>").join("")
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
document.addEventListener("pointerdown", e => {
const t = e.target, in_ = sel => !!(t.closest && t.closest(sel));
if ((N4DSEL.sets != null || N4DSEL.ex != null) && !in_(".n4-dcard,.n4-wkcard")) { ["sets", "ex"].forEach(k => { if (N4DSEL[k] != null) { N4DSEL[k] = null; n4dayRedraw(k); } }); }
if (typeof N4WKSEL !== "undefined" && N4WKSEL != null && !in_(".n4-dcard,.n4-wkcard")) { N4WKSEL = null; n4wkRedraw(); }
if (N4MSEL != null && !in_(".n4-mbars")) { const b = $(".n4-mbars"); if (b) n4mShow(b, null); else N4MSEL = null; }
const k = PAGE && PAGE.kind;
if (k && N4P[k] && N4P[k].i && !in_(".n4-pl") && !in_(".n4-seg")) { const st = n4st(k); if (st.pick != null) { st.pick = null; N4STILL = true; n4redraw(); N4STILL = false; } }
}, true);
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
n4psKeep(); render(); n4psDraw(0);        // the Dashboard picture and the profile
toast("Photo updated");
};
im.onerror = () => { URL.revokeObjectURL(u); toast("That picture could not be opened"); };
im.src = u;
});
}
f.click();
};
const N4GH_KEY = "nitfit:gh", N4GHD_KEY = "nitfit:ghd";
const N4GH_SCOPES = ["openid", "email", "https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly", "https://www.googleapis.com/auth/googlehealth.sleep.readonly"];
const N4GH_API = "https://health.googleapis.com/v4/users/me/dataTypes/";
const n4ghRedirect = () => location.origin + location.pathname.replace(/index\.html$/, "");
function n4gh() { try { return JSON.parse(localStorage.getItem(N4GH_KEY) || "{}"); } catch (_) { return {}; } }
function n4ghSet(p) { const g = Object.assign(n4gh(), p); try { localStorage.setItem(N4GH_KEY, JSON.stringify(g)); } catch (_) {} return g; }
function n4ghData() { try { return JSON.parse(localStorage.getItem(N4GHD_KEY) || "{}"); } catch (_) { return {}; } }
function n4ghOk() { const g = n4gh(); return !!(g.tok && g.exp > Date.now()); }
function n4ghDay(iso) { const d = n4ghData().days; return d && d[iso]; }
function n4ghSignIn(silent) {
const g = n4gh(); if (!g.cid) return;
const st = Math.random().toString(36).slice(2) + Date.now().toString(36);
n4ghSet({ state: st, silent: !!silent, tried: Date.now() });
const q = new URLSearchParams({ client_id: g.cid, redirect_uri: n4ghRedirect(), response_type: "token", scope: N4GH_SCOPES.join(" "), state: st, include_granted_scopes: "false" });
if (silent) { q.set("prompt", "none"); if (g.email) q.set("login_hint", g.email); }
location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + q.toString());
}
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
try {
const s = new Date(n4dt(n4add(RT, -2))), e = new Date(n4dt(end));
const r = await n4ghFetch("active-energy-burned/dataPoints:rollUp", { range: { startTime: s.toISOString(), endTime: e.toISOString() }, windowSize: "3600s", pageSize: 100 });
(r.rollupDataPoints || []).forEach(x => { if (!x.startTime || !x.activeEnergyBurned) return; const t = new Date(x.startTime), iso = n4iso(t);
const dd = day(iso); (dd.h || (dd.h = Array(24).fill(0)))[t.getHours()] += x.activeEnergyBurned.kcalSum || 0; });
} catch (e) { if (e.message === "signin") throw e; }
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
setTimeout(() => {
const g = n4gh(); if (!g.on || !g.cid) return;
if (n4ghOk()) return n4ghSync();
const busy = typeof activeSession === "function" && activeSession();
if (!busy && !PAGE && (!g.tried || Date.now() - g.tried > 3 * 3600000)) n4ghSignIn(true);
}, 2500);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && n4gh().on && n4ghOk()) n4ghSync(); });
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
const w5mk = (v, m) => "pictures/body/mask-" + v + "-" + m.toLowerCase().replace(/ /g, "") + ".png";   // one mask per muscle and side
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
if (kind === "legs") { const f = planFor(k).map(it => tagsOf(it.ex)[0]).find(m => ["Quads", "Hamstrings", "Glutes"].includes(m)); key = k === "legsA" || k === "legsB" ? k : f === "Hamstrings" || f === "Glutes" ? "legsB" : "legsA"; }
const abs = planFor(k).some(it => ["Abs", "Obliques"].includes(tagsOf(it.ex)[0]));
return key + (abs && (key === "chest" || key === "legsA") ? "-abs" : "");
}
const w7img = k => "pictures/workout-cards/" + w7pic(k) + ".webp";
const W7MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z" fill="currentColor"/></svg>';
const W7CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.7" y="4.9" width="16.6" height="15.2" rx="3"/><path d="M3.7 9.6h16.6M8 3.2v3.2M16 3.2v3.2"/><g fill="currentColor" stroke="none"><circle cx="8.2" cy="13.2" r="1"/><circle cx="12" cy="13.2" r="1"/><circle cx="15.8" cy="13.2" r="1"/><circle cx="8.2" cy="16.6" r="1"/><circle cx="12" cy="16.6" r="1"/></g></svg>';
const W7PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 4.8v14.4M4.8 12h14.4"/></svg>';
const W7SF = {
dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="6.5" width="3.2" height="11" rx="1.3"/><rect x="15.8" y="6.5" width="3.2" height="11" rx="1.3"/><path d="M2.8 9.8v4.4M21.2 9.8v4.4M8.2 12h7.6"/></svg>',
addc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.7"/><path d="M12 8v8M8 12h8"/></svg>',
list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9.5 6.5h10.5M9.5 12h10.5M9.5 17.5h10.5"/><circle cx="5" cy="6.5" r="1.25" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="5" cy="17.5" r="1.25" fill="currentColor" stroke="none"/></svg>',
cycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.2 11.2A7.3 7.3 0 0 0 6.4 7.1"/><path d="M4.8 12.8a7.3 7.3 0 0 0 12.8 4.1"/><path d="M6.3 3.6v3.6h3.6"/><path d="M17.7 20.4v-3.6h-3.6"/></svg>',
chev: '<svg class="w7s-ch" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5L6.5 7l-5 5.5"/></svg>',
};
const W7SUNRISE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.6a5 5 0 0 0-5 5h10a5 5 0 0 0-5-5z" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 17.6h18M6 20.4h12M12 3.4v2.8M4.6 8.4l1.9 1.6M19.4 8.4l-1.9 1.6"/></g></svg>';
const W7SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7"/></g></svg>';
function w7restIcon() { const h = new Date().getHours(); return h >= 5 && h < 12 ? ["sunrise", W7SUNRISE] : h >= 12 && h < 18 ? ["sun", W7SUN] : ["moon", W7MOON]; }
const W7AMB = { back: "98 86 255", chest: "232 40 96", legs: "236 128 28", rest: "150 150 160" };
const W7PICS = [];
let W7WARM = 0;
function w7warm() { if (W7WARM++) return; ["back", "chest", "chest-abs", "legsA", "legsA-abs", "legsB"].forEach(n => { const im = new Image(); im.src = "pictures/workout-cards/" + n + ".webp"; W7PICS.push(im); if (im.decode) im.decode().catch(() => {}); }); }
setTimeout(w7warm, 900);
setTimeout(() => { ["front", "back"].forEach(v => ["dark.webp", "lit.webp"].map(x => "pictures/body/" + v + "-" + x).concat(W5VIEW[v].map(m => w5mk(v, m))).forEach(u => { const im = new Image(); im.src = u; W7PICS.push(im); })); }, 2500);
const W7OPEN_H = 330, W7PEEK = 54, W7SH = 104, W7GAP = 12;
let W7OPEN = 0, W7KEY = "", W7T = 0, W7BLOCK = 0, W7FOLD = false, W7LAST = { t: 0, i: -1 }, W7PEND = 0;
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-a="tab"]'); if (b && b.dataset.tab !== "workout") { W7FOLD = false; W7OPEN = 0; } }, true);
document.addEventListener("click", e => { if (W7BLOCK && Date.now() - W7BLOCK < 450 && !(e.target.closest && e.target.closest(".w7-cd"))) { e.stopPropagation(); e.preventDefault(); } }, true);
function w7days() {
const d = today(), act = activeSession();
const s0 = d, out = [];   // 15.26 (Nit): today is always the first card and says Today, even after a workout today
const Q = typeof brainQueue === "function" ? brainQueue(d, 7) : null;   // 15.32: a missed day moves the plan along (T38)
for (let i = 0; i < 7; i++) {
const x = addDays(s0, i), k = Q ? Q[i] : dayKeyFor(x);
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
const art = c.k ? '<div class="w7-glow"></div><img class="w7-art' + (w7pic(c.k).startsWith("legs") ? " w7-artl" : "") + '" alt="" decoding="' + (i === W7OPEN ? "sync" : "async") + '" src="' + w7img(c.k) + '">' : (() => { const r = w7restIcon(); return '<i class="w7-moon w7-' + r[0] + '">' + r[1] + "</i>"; })();
return '<div class="w7-c w7-' + c.kind + '" data-i="' + i + '" data-a="w7tap"' + (c.k ? ' data-day="' + c.k + '"' : "") + ' role="button" tabindex="0" aria-label="' + esc(c.title + ", " + c.when) + '">'
+ '<div class="w7-sheen"></div>' + art + '<div class="w7-fade"></div>'
+ '<div class="w7-top"><span class="w7-name">' + esc(c.title) + '</span><span class="w7-eb">' + esc(c.eb) + '</span><span class="w7-when">' + esc(c.when) + "</span></div>"
+ (c.k ? "" : '<span class="w7-sub">Recovery is part of the plan</span>')
+ '<b class="w7-t">' + esc(c.title).replace(" + ", " +<br>") + '</b><div class="w7-btns">' + btn + "</div></div>";
}
function vWorkout5() {
const days = w7days(), key = days[0].x + days.map(c => c.k || "r").join("");
if (key !== W7KEY) { W7KEY = key; W7OPEN = 0; }
let h = '<div class="n4-dhead"><h1 class="n4-lt">Workout</h1><div class="w7-hb"><button class="w5-ib press" data-a="n4cal" aria-label="Calendar">' + W7CAL + '</button><button class="w5-ib press" data-a="w7plus" aria-label="New">' + W7PLUS + "</button></div></div>";
const pos = w7pos(days.length);
h += '<div class="w7-amb" id="w7amb">' + Object.keys(W7AMB).map(k => '<i data-k="' + k + '"' + (k === days[W7OPEN].kind ? ' class="on"' : "") + ' style="--a:' + W7AMB[k] + '"></i>').join("") + "</div>";
w7warm();
h += '<div class="w7-wal" id="w7wal" style="height:' + pos.h + 'px">' + days.map((c, i) => w7card(c, i).replace('class="w7-c ', 'style="transform:translateY(' + pos.t[i] + "px);height:" + pos.hh[i] + "px;z-index:" + (i + 1) + '" class="w7-c ' + (i === W7OPEN && !W7FOLD ? "w7-open " : "") + (i === days.length - 1 ? "w7-last " : ""))).join("") + "</div>";
return '<div class="n4 w7x">' + h + "</div>";
}
function w7pos(n) {
const t = [], hh = []; let y = 0;
for (let i = 0; i < n; i++) {
t.push(y);
const open = i === W7OPEN && !W7FOLD;
hh.push(open ? W7OPEN_H : i === n - 1 ? W7SH : Math.min(W7OPEN_H, W7PEEK * (n - 1 - i) + 60));
y += open ? W7OPEN_H + W7GAP : W7PEEK;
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
const a = document.getElementById("w7amb"); if (a) { const k = cs[W7OPEN].className.match(/w7-(back|chest|legs|rest)/); a.querySelectorAll("i").forEach(x => x.classList.toggle("on", x.dataset.k === (k ? k[1] : "rest"))); }
const m = $("#main"), r = w.getBoundingClientRect(), top = r.top + p.t[W7OPEN], over = top + W7OPEN_H - (innerHeight - 110);
if (m && !W7FOLD && (top < 90 || over > 0)) m.scrollTo({ top: m.scrollTop + (top < 90 ? top - 100 : over), behavior: "smooth" });
}
ACT.w7tap = el => {
const i = +el.dataset.i, now = Date.now();
if (now - W7LAST.t < 380 && W7LAST.i === i) { clearTimeout(W7PEND); W7LAST = { t: 0, i: -1 }; W7BLOCK = now; if (!W7FOLD) { haptic(); W7FOLD = true; W7T = now; w7lay(); } return; }
W7LAST = { t: now, i };
if (W7FOLD) { haptic(); W7FOLD = false; W7OPEN = i; W7T = now; w7lay(); return; }
if (i === W7OPEN && now - W7T < 420) return;
if (i === W7OPEN) {                                                   // 15.22: the open card opens its day page on one tap
if (!el.dataset.day) return;
clearTimeout(W7PEND); W7BLOCK = now; W7LAST = { t: 0, i: -1 }; ACT.preview(el);
return;
}
haptic(); W7OPEN = i; W7T = now; w7lay();
};
ACT.w7start = el => {
if (Date.now() - W7T < 420) return ACT.w7tap(el.closest(".w7-c"));   // the second tap of a double tap
if (W7FOLD) return;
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
const _w7calday = ACT.n4calday;
ACT.n4calday = el => { if (PAGE && PAGE.kind === "n4score") return _w7calday(el); const d = el.dataset.d; ACT.n4calx(); openPage({ kind: "n4score", day: d }); };
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("w7-c")) { e.preventDefault(); ACT.w7tap(e.target); } });
const W8CD = { back: ["#A99BFF", "#6A58FF", "#2A2366"], chest: ["#FF7A9A", "#FF2D5A", "#5C1024"], legs: ["#FFC75A", "#FF9500", "#5E3606"], rest: ["#D8D8DE", "#9A9AA2", "#3A3A3E"] };
ACT.w5go = el => {
if (activeSession()) return ACT.resume();
const dk = el.dataset.day; if (!dk || !DAYS[dk]) return;
if (document.querySelector(".w8-cd")) return;
haptic(); try { iwUnlockAudio(); ensureAudio(); } catch (_) {}
const kind = w7kind(dk), col = W8CD[kind] || W8CD.rest, R = 112, C = 2 * Math.PI * R, GAP = 0, LR = C * (360 - GAP) / 360;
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
const go = () => { if (done) return; done = true; cdTone(true); ov.classList.add("w8-out"); setTimeout(() => ov.remove(), 380); ACT.start({ dataset: { day: dk } }); };
const setNum = n => { if (n === shown) return; shown = n; num.classList.remove("w8-in"); void num.offsetWidth; num.textContent = String(n); num.classList.add("w8-in"); haptic(); if (!FREEZE) cdTone(false); };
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
function cdTone(go) {
try { ensureAudio(); if (!AC) return; const vol = S.settings.vol == null ? 1 : S.settings.vol; if (!vol) return;
const now = AC.currentTime, f = go ? 1567.98 : 1046.5, len = go ? 0.42 : 0.16;
[1, 2].forEach(h => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f * h;
g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + 0.008);
g.gain.setValueAtTime((h === 1 ? 0.5 : 0.08) * vol, now + len * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, now + len);
o.connect(g).connect(AC.destination); o.start(now); o.stop(now + len + 0.02); });
} catch (_) {}
}
const LV_KIND = dk => /^chest/.test(dk) ? "c" : /^back/.test(dk) ? "b" : /^legs/.test(dk) ? "l" : "";
const LV_THUMB = { c: "pictures/workouts-small/chest.webp", b: "pictures/workouts-small/back.webp", l: "pictures/workouts-small/legs-front.webp", lB: "pictures/workouts-small/legs-back.webp" };
const LV_MUS = { Biceps: "biceps", Calves: "calves", Chest: "chest", Core: "abs", Abs: "abs", Forearms: "forearms", Glutes: "glutes", Hamstrings: "hams", Lats: "lats",
Quads: "quads", "Rear delts": "reardelts", "Rear Delts": "reardelts", Shoulders: "frontdelts", "Front Delts": "frontdelts", "Side delts": "sidedelts", "Side Delts": "sidedelts",
Traps: "traps", Triceps: "triceps", "Upper back": "upperback", "Upper Back": "upperback", "Upper Chest": "chest", "Mid Chest": "chest", "Lower Chest": "chest",
"Lower Abs": "abs", "Upper Abs": "abs", Obliques: "abs" };
const LV_SAB = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], LV_MAB = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let LV_SIG = "";
const N4PL = { n4lats: N4P.n4lats, n4sdelts: N4P.n4sdelts };
function lvDays() {
const days = {}, T = N4REAL;
Object.values(S.sets).forEach(x => {
if (x.w || !x.d || x.d > T) return; const s = S.sessions[x.sessionId];
const r = days[x.d] = days[x.d] || { sets: [], ses: {} };
r.sets.push(x); if (s) r.ses[s.id] = s;
});
return days;
}
const LVM = { e: null, n: -1, s: null, m: {} };
function lvMemo(k, fn) { if (LVM.e !== EV || LVM.n !== EV.length || LVM.s !== S.sets) { LVM.e = EV; LVM.n = EV.length; LVM.s = S.sets; LVM.m = {}; } const m = LVM.m; return k in m ? m[k] : (m[k] = fn()); }
function lvLazy(o, k, fn) { Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { const v = fn(); Object.defineProperty(o, k, { configurable: true, enumerable: true, writable: true, value: v }); return v; } }); return o; }
const lvMins = s => lvMemo("min" + s.id, () => sesMins(s));   // 15.39: first set to last set (sesTime in app/ui.js)
const lvExName = id => lvMemo("nm" + id, () => (getEx(id) || {}).n || id);
const lvSesName = s => s.name || (DAYS[s.dayKey] || {}).name || "Workout";
function lvSync() {
const sig = Object.keys(S.sets).length + ":" + Object.keys(S.sessions).length + ":" + Object.keys(S.weights).length + ":" + (EV.length ? EV[EV.length - 1].id : "");
if (sig === LV_SIG) return; LV_SIG = sig;
const D = lvDays(), T = N4REAL;
Object.keys(N4DAY).forEach(d => { const r = N4DAY[d]; Object.assign(r, { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0 }); delete r.pl; });
Object.keys(D).forEach(d => {
const r = N4DAY[d] = N4DAY[d] || (NF_DEMO ? { k: 300, kt: 1100, st: 4000, di: 2.9, el: 10 } : { k: 0, kt: 0, st: 0, di: 0, el: 0 }), day = D[d], ses = Object.values(day.ses);
const per = {}; day.sets.forEach(x => { per[x.exId] = (per[x.exId] || 0) + 1; });
const main = ses.sort((a, b) => sessionSets(b.id).length - sessionSets(a.id).length)[0];
const plan = main && main.items ? main.items.reduce((a, it) => a + (it.n || it.sets || 0), 0) : 0;
r.s = day.sets.length; r.x = Object.values(per).sort((a, b) => b - a);
r.t = main ? LV_KIND(main.dayKey || "") : ""; r.n = main ? lvSesName(main) : "";
r.h = main ? new Date(sesTime(main).a).getHours() : 7; r.m = ses.reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0);
const sc = typeof brainDayScore === "function" ? brainDayScore(d) : null;
r.f = sc ? sc.total / 100 : (plan ? Math.min(1, r.s / plan) : Math.min(1, r.s / 18)); r.sc = sc;
});
if (!NF_DEMO) { const ks = Object.keys(D).sort(); if (ks.length) for (let d = ks[0]; d <= T; d = n4add(d, 1)) if (!N4DAY[d]) N4DAY[d] = { f: 0, s: 0, x: [], t: "", n: "", h: 0, m: 0, k: 0, kt: 0, st: 0, di: 0, el: 0 }; }
const dk = typeof brainQueue === "function" ? brainQueue(T, 1)[0] : dayKeyFor(T), tr = N4DAY[T];
if (tr && !tr.s && dk && planFor(dk).length) tr.pl = { t: LV_KIND(dk), x: planFor(dk).length };
Object.keys(N4XH).forEach(k => delete N4XH[k]); Object.keys(N4XMUS).forEach(k => delete N4XMUS[k]);
const byEx = {};
Object.keys(D).sort().forEach(d => D[d].sets.forEach(x => { const nm = lvExName(x.exId); ((byEx[nm] = byEx[nm] || {})[d] = byEx[nm][d] || []).push(x); }));
Object.keys(byEx).forEach(nm => {
N4XH[nm] = Object.keys(byEx[nm]).sort().map(d => [d, byEx[nm][d].map(x => (x.kg || 0) + "x" + x.reps).join(",")]);
const id = byEx[nm][Object.keys(byEx[nm])[0]][0].exId, f = (typeof FOCUS !== "undefined" && FOCUS[id]) || [(getEx(id) || {}).m], mm = {};
f.forEach((m, i) => { const k = LV_MUS[m]; if (k && mm[k] == null) mm[k] = i ? .5 : 1; }); N4XMUS[nm] = mm;
});
N4XN.length = 0; Object.keys(N4XH).forEach(k => N4XN.push(k));
Object.keys(N4P).forEach(k => { if (/^n4x\d/.test(k)) delete N4P[k]; });
N4HIST = null; W5D = null;
lvPages(D); lvScale();
}
function lvNice(v) { if (v <= 4) return 4; const p = Math.pow(10, Math.floor(Math.log10(v))), m = [1, 2, 2.5, 4, 5, 8, 10].find(q => q * p >= v); let n = m * p; if (n % 2) n += 1; return n; }
function lvRange(kind, bars, bw, vl, xl, tips, value, extra) {
const mx = lvNice(Math.max(1, ...bars) * 1.12);
return Object.assign({ kind: "bars", label: "Total", value: n4fmt(value), bars, max: mx, ticks: [0, mx / 2, mx], bw, vl, xl, tips }, extra || {});
}
function lvBuckets(mon) {
const T = N4REAL, td = n4dt(T), w0 = n4add(T, -((td.getDay() + 7 - mon) % 7));
const week = [...Array(7)].map((_, i) => n4add(w0, i));
const month = [...Array(30)].map((_, i) => n4add(T, i - 29));
const y = td.getFullYear(), yr = [...Array(12)].map((_, i) => y + "-" + String(i + 1).padStart(2, "0"));
return lvLazy({ T, week, month, yr }, "six", () => n4months(6, mon));
}
const n4hm = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h >= 100 ? n4fmt(Math.round(m / 60)) + "<small>h</small>" : (h ? h + "<small>h</small>" : "") + (r || !h ? (h ? " " : "") + r + "<small>m</small>" : ""); };
function lvPage(key, unit, dayV0, headOf, opts) {
const D = LV_D, P = N4P[key]; if (!P || !P.i) return;
const DV = {}, dayV = d => d in DV ? DV[d] : (DV[d] = dayV0(d));
const R = {}, o = opts || {}, avgT = (v, u) => (o.hours && u === "hr" ? v.toFixed(1) + " hr" : o.mins ? v.toFixed(1) + " min" : v.toFixed(1));
const sum = ds => ds.reduce((a, d) => a + dayV(d), 0), heads = ds => headOf(ds);
const tm = ds => o.hours ? { side: ["Time", n4hm(sum(ds))] } : {};   // 15.46: the bars are time, so the time stands beside the count
const first = Object.keys(D).reduce((a, d) => a && a < d ? a : d, "") || N4REAL, avg = (bars, label, u, f0, to0) => {   // f0, to0: only days (or months) that have already happened count
const from = f0 != null ? f0 : Math.max(0, bars.findIndex(v => v > 0)); const b = bars.slice(from, to0); const v = b.length ? b.reduce((a, x) => a + x, 0) / b.length : 0; return { v, label, text: avgT(v, u) + " a " + (/^D/.test(label) ? "day" : /^W/.test(label) ? "week" : "month"), from }; };   // 15.52: the number says what it is, "15.7 a week"
[0, 1].forEach(mon => {
const B = lvBuckets(mon), sfx = mon ? "_m" : "", T = B.T, td = n4dt(T);
const dayR = d => { const hb = Array(24).fill(0); (D[d] ? D[d].sets : []).forEach(x => { const h = new Date(x.ts).getHours(); hb[h] += o.hourV ? o.hourV(x) : 1; });
if (o.hourFix) o.hourFix(hb, d);
return lvRange("D", hb, .7, [0, .25, .5, .75, 1], [{ x: 0, t: "12 AM" }, { x: .25, t: "6 AM" }, { x: .5, t: "12 PM" }, { x: .75, t: "6 PM" }],
[...Array(24)].map((_, h) => n4hr(h) + " to " + n4hr((h + 1) % 24)), heads([d]), Object.assign(tm([d]), d === T ? {} : { label: lvDay(d) }, o.pu ? { pu: "min" } : {})); };
if (!mon) { lvLazy(R, "D", () => dayR(T)); P.i.dayR = dayR; }
lvLazy(R, "W" + sfx, () => { const wv = B.week.map(d => d > T ? 0 : dayV(d));
return lvRange("W", wv, .7, [...Array(8)].map((_, i) => i / 7),
B.week.map((d, i) => ({ x: i / 7, t: LV_SAB[n4dt(d).getDay()], on: d === T })), B.week.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]),
heads(B.week.filter(d => d <= T)),
Object.assign(tm(B.week.filter(d => d <= T)), { avg: avg(wv, "Daily average", "min", Math.max(0, B.week.findIndex(d => d >= first)), B.week.indexOf(T) + 1) }, o.pu ? { pu: "min" } : {})); });   // 15.37: Average works on W too
lvLazy(R, "M" + sfx, () => { const mb = B.month.map(dayV), five = n4five(B.month);
return lvRange("M", mb, .66, five.vl, five.xl,
B.month.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]), heads(B.month),
Object.assign(tm(B.month), { avg: avg(mb, "Daily average", "min") }, o.pu ? { pu: "min" } : {})); });
lvLazy(R, "6M" + sfx, () => { const G = B.six, wb = G.g.map(q => { const ds = q.filter(d => d <= T); const v = sum(ds); return o.hours ? Math.round(v / 60 * 100) / 100 : v; });
return lvRange("6M", wb, .66, G.vl, G.xl,
G.g.map(q => "Week of " + n4dt(q[0]).getDate() + " " + LV_MAB[n4dt(q[0]).getMonth()]), heads(G.g.flat().filter(d => d <= T)),
Object.assign(tm(G.g.flat().filter(d => d <= T)), { xs: G.xs, avg: avg(wb, "Weekly average", o.hours ? "hr" : "") }, o.hours ? { pu: "hr" } : {})); });
if (!mon) lvLazy(R, "Y", () => {
const yd = m => Object.keys(D).filter(d => d.slice(0, 7) === m);
const yb = B.yr.map(m => { const v = sum(yd(m)); return o.hours ? Math.round(v / 60 * 100) / 100 : v; });
return lvRange("Y", yb, .62, [...Array(13)].map((_, i) => i / 12), B.yr.map((m, i) => ({ x: i / 12, t: N4MON[i][0] })), B.yr.map((m, i) => N4MON[i].slice(0, 3) + " " + td.getFullYear()),
heads(B.yr.flatMap(yd)), Object.assign(tm(B.yr.flatMap(yd)), { avg: avg(yb, "Monthly average", o.hours ? "hr" : "", null, td.getMonth() + 1) }, o.hours ? { pu: "hr" } : {}));
});
});
P.i.ranges = R; P.i.unit = unit; P.i.avgRanges = ["W", "M", "6M", "Y"];
if (o.below) { P.i.below = o.below(); P.i.dayBelow = d => o.below(d); }
}
const lvDay = d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()];
let LV_D = {};
function lvPages(D) {
LV_D = D;
const setsOf = d => D[d] ? D[d].sets.length : 0, exOf = d => D[d] ? new Set(D[d].sets.map(x => x.exId)).size : 0;
const sesOf = d => D[d] ? Object.values(D[d].ses) : [], minsOf = d => sesOf(d).reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0);
lvPage("n4sets", "sets", setsOf, ds => ds.reduce((a, d) => a + setsOf(d), 0), { below: d => lvBelow("sets", null, d) });
lvPage("n4ex", "exercises", exOf, ds => ds.reduce((a, d) => a + exOf(d), 0), { below: d => lvBelow("ex", null, d), hourV: () => 0,   // 15.39: an hour's bar counts the exercises you started then, not their sets
hourFix: (hb, d) => { const seen = {}; (D[d] ? D[d].sets.slice() : []).sort((a, b) => a.ts < b.ts ? -1 : 1).forEach(x => { if (!seen[x.exId]) { seen[x.exId] = 1; hb[new Date(x.ts).getHours()]++; } }); } });
lvPage("n4workouts", "workouts", minsOf, ds => ds.reduce((a, d) => a + sesOf(d).length, 0),
{ pu: 1, hours: 1, mins: 1, hourV: () => 0, hourFix: (hb, T) => sesOf(T).forEach(s => { hb[new Date(sesTime(s).a).getHours()] += lvMins(s, sessionSets(s.id)); }), below: d => lvBelow("work", null, d) });
const mw = x => (N4XMUS[lvExName(x.exId)] || {}), r1 = v => Math.round(v * 2) / 2;
Object.keys(N4MUS).forEach(k => {
const key = "n4m_" + k, of = d => r1(D[d] ? D[d].sets.reduce((a, x) => a + (brainSetCounts(x) ? (mw(x)[k] || 0) : 0), 0) : 0);   // 15.32: hard sets only (T1)
N4P[key] = { h: N4PL.n4lats.h.replace("<h1>Lats</h1>", "<h1>" + N4MUS[k] + "</h1>"), c: N4PL.n4lats.c, i: { unit: "sets", def: "W" } };
lvPage(key, "sets", of, ds => r1(ds.reduce((a, d) => a + of(d), 0)), { hourV: x => brainSetCounts(x) ? (mw(x)[k] || 0) : 0, below: d => lvBelow("mus", k, d) });
});
}
const LV_RCH = '<svg class="n4-rch" viewBox="0 0 8 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5l5 5-5 5"/></svg>';
function lvRangeDays(r) {
const T = N4REAL, td = n4dt(T), mon = n4wsd();
if (r === "D") return [T];
if (r === "W") { const w0 = n4add(T, -((td.getDay() + 7 - mon) % 7)); return [...Array(7)].map((_, i) => n4add(w0, i)).filter(d => d <= T); }
if (r === "M") return [...Array(30)].map((_, i) => n4add(T, i - 29));
if (r === "6M") { return n4months(6, mon).g.flat().filter(d => d <= T); }   // the same six months as the graph
return Object.keys(LV_D).filter(d => d.slice(0, 4) === T.slice(0, 4));
}
const LV_TITLE = { D: "Today", W: "This week", M: "Last 30 days", "6M": "Last 6 months", Y: "This year" };
const lvClock = ts => { const t = new Date(ts), h = t.getHours(); return (h % 12 || 12) + ":" + String(t.getMinutes()).padStart(2, "0") + (h < 12 ? " AM" : " PM"); };
function lvSesRow(s) {
const sets = sessionSets(s.id).filter(x => !x.w), k = LV_KIND(s.dayKey || ""), th = k === "l" && /B$/.test(s.dayKey) ? LV_THUMB.lB : LV_THUMB[k] || LV_THUMB.c, d = n4dt(s.d), two = LV_D[s.d] && Object.keys(LV_D[s.d].ses).length > 1;
return '<button class="n4-li n4-th" data-a="wlogOpen" data-id="' + esc(s.id) + '"><span class="n4-tm"><img decoding="sync" src="' + th + '" alt=""></span><div class="n4-m"><b>' + N4WD[d.getDay()] + "</b><span>"
+ d.getDate() + " " + LV_MAB[d.getMonth()] + (two ? ", " + lvClock(sesTime(s).a) : "") + ", " + lvMins(s, sets) + " min</span></div><em>" + sets.length + (sets.length === 1 ? " set" : " sets") + "</em>" + LV_RCH + "</button>";
}
function lvExRows(ds, cap, mus) {
const per = {}, ses = {};
ds.forEach(d => (LV_D[d] ? LV_D[d].sets : []).forEach(x => { if (mus && !(N4XMUS[lvExName(x.exId)] || {})[mus]) return; per[x.exId] = (per[x.exId] || 0) + 1; const s = S.sessions[x.sessionId]; if (s) (ses[x.exId] = ses[x.exId] || new Set()).add(lvSesName(s)); }));
return Object.keys(per).sort((a, b) => per[b] - per[a]).slice(0, cap || 40).map(id => {
const nm = lvExName(id), wh = [...(ses[id] || [])].sort().join(", ");
return '<a data-a="n4exd" data-i="' + esc(id) + '" data-x="' + esc(nm) + '" class="n4-li n4-th"><span class="n4-tm"><img decoding="sync" loading="lazy" src="' + exThumbSrc(id) + '" alt=""></span><div class="n4-m"><b>' + esc(nm) + "</b><span>" + esc(wh) + "</span></div><em>"
+ per[id] + (per[id] === 1 ? " set" : " sets") + "</em>" + LV_RCH + "</a>";
}).join("");
}
const lvSes = ds => { const all = []; ds.forEach(d => { if (LV_D[d]) Object.values(LV_D[d].ses).forEach(s => all.push(s)); }); return all.sort((a, b) => a.startTs < b.startTs ? 1 : -1); };
const lvSesRows = ds => lvSes(ds).reverse().map(lvSesRow).join("");   // 15.49 (Nit): D and W run like the graph, Sunday on top and the newest day at the bottom
const lvPl = (n, w) => n4fmt(n) + " " + w + (n === 1 ? "" : "s");
function lvMonSum(ses) {
let sets = 0, min = 0; ses.forEach(s => { const x = sessionSets(s.id); sets += x.filter(z => !z.w).length; min += lvMins(s, x); });
return { n: ses.length, sets, time: min < 60 ? min + " min" : Math.round(min / 60) + " hr" };
}
const lvMonName = m => N4MON[+m.slice(5) - 1] + (m.slice(0, 4) === N4REAL.slice(0, 4) ? "" : " " + m.slice(0, 4));
function lvMonRows(ds, kind, r) {
const by = {}; lvSes(ds).forEach(s => { const m = s.d.slice(0, 7); (by[m] = by[m] || []).push(s); });
return Object.keys(by).sort().reverse().map(m => {
const x = lvMonSum(by[m]), w = kind === "work", a = lvPl(x.n, "workout"), b = lvPl(x.sets, "set");
return '<button class="n4-li n4-mr" data-a="lvMon" data-m="' + m + '" data-r="' + r + '" data-w="' + (w ? 1 : 0) + '"><div class="n4-m"><b>' + lvMonName(m) + "</b><span>" + (w ? b : a) + ", " + x.time + "</span></div><em>" + (w ? a : b) + "</em>" + LV_RCH + "</button>";
}).join("");
}
ACT.lvMon = el => { haptic(); openPage({ kind: "n4mon", m: el.dataset.m, r: el.dataset.r, w: +el.dataset.w }); };
const lvWeeks = () => { const d = lvRangeDays("M"); return [d.slice(0, 8), d.slice(8, 16), d.slice(16, 23), d.slice(23)]; };
function lvSpan(ds) { const a = n4dt(ds[0]), b = n4dt(ds[ds.length - 1]), m = x => " " + LV_MAB[x.getMonth()]; return a.getDate() + (a.getMonth() === b.getMonth() ? "" : m(a)) + " to " + b.getDate() + m(b); }
function lvWeekRows(kind) {
const W = lvWeeks().map(ds => ({ ds, ses: lvSes(ds) })), w = kind === "work"; if (!W.some(x => x.ses.length)) return "";
return W.map(({ ds, ses }, i) => {
const x = lvMonSum(ses), a = lvPl(x.n, "workout"), b = lvPl(x.sets, "set"), t = '<div class="n4-m"><b>Week ' + (i + 1) + "</b><span>" + lvSpan(ds) + (x.n ? ", " + (w ? b : a) : "") + "</span></div><em>" + (w ? a : b) + "</em>";
return x.n ? '<button class="n4-li n4-mr" data-a="lvWeek" data-i="' + i + '" data-w="' + (w ? 1 : 0) + '">' + t + LV_RCH + "</button>" : '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>';
}).join("");
}
ACT.lvWeek = el => { haptic(); openPage({ kind: "n4mon", wk: +el.dataset.i, w: +el.dataset.w }); };
N4V.n4mon = () => {
const p = PAGE.w ? "n4workouts" : "n4sets", wk = PAGE.wk != null, ds = wk ? lvWeeks()[PAGE.wk] : lvRangeDays(PAGE.r).filter(d => d.slice(0, 7) === PAGE.m), ses = wk ? lvSes(ds).reverse() : lvSes(ds), x = lvMonSum(ses);
const v = PAGE.w ? [x.n, "workout"] : [x.sets, "set"];
return n4wrap(p, N4P[p].h.replace(/<h1>[^<]*<\/h1>/, "<h1>" + (wk ? "Week " + (PAGE.wk + 1) : N4MON[+PAGE.m.slice(5) - 1] + " " + PAGE.m.slice(0, 4)) + "</h1>").replace('<div id="app"></div>',
'<div class="n4-hd"><span>' + (PAGE.w ? "Workouts" + (wk ? ", " + lvSpan(ds) : "") : wk ? lvSpan(ds) : "Total") + "</span><b>" + n4fmt(v[0]) + (PAGE.w ? "" : "<small>" + v[1] + (v[0] === 1 ? "" : "s") + "</small>") + "</b></div>"
+ '<h2 class="n4-sh">Workouts</h2><div class="n4-list">' + (ses.map(lvSesRow).join("") || '<p class="n4-none">Nothing logged in this time.</p>') + '</div><div style="height:50px"></div>'));
};
{ const back = k => /^n4(sets|ex|workouts|mon|scale|wgrp|m_\w+)$/.test(k || "");
const _op = openPage; openPage = function () { if (PAGE && back(PAGE.kind)) PAGE._y = $("#page").scrollTop; return _op.apply(this, arguments); };
const _pb = ACT.pageBack; ACT.pageBack = function () { const r = _pb.apply(this, arguments), pg = $("#page");
if (PAGE && PAGE._y && back(PAGE.kind)) { pg.querySelectorAll(".n4-list").forEach(l => { l.style.contentVisibility = "visible"; }); pg.scrollTop = PAGE._y; } return r; }; }
function lvBelow(kind, mus, day) {   // day: only the D list, for that day
const out = {}, make = r => {
const ds = day ? [day] : lvRangeDays(r), t = day && day !== N4REAL ? lvDay(day) : LV_TITLE[r], ses = r === "Y" || r === "6M" ? lvMonRows(ds, kind, r) : r === "M" ? lvWeekRows(kind) : lvSesRows(ds), ex = lvExRows(ds, 200, mus);
const none = '<p class="n4-none">' + (r === "D" ? "Nothing logged yet today." : "Nothing logged in this time.") + "</p>";
if (!NF_DEMO && !ses && !ex) return kind === "mus" && /^(lats|sidedelts)$/.test(mus) ? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="pictures/cards/' + mus + '-large.webp" alt=""></div>' : "";   // 15.27: nothing logged, no list
if (kind === "mus") return (/^(lats|sidedelts)$/.test(mus) ? '<h2 class="n4-sh">Where it is</h2><div class="n4-mpic"><img decoding="sync" src="pictures/cards/' + mus + '-large.webp" alt=""></div>' : "")
+ '<h2 class="n4-sh">Exercises · ' + t + '</h2><div class="n4-list">' + (ex || none) + "</div>";
if (kind === "work") return '<h2 class="n4-sh">Workouts · ' + t + '</h2><div class="n4-list">' + (ses || none) + "</div>";
if (kind === "ex") return '<h2 class="n4-sh">Exercises · ' + t + '</h2><div class="n4-list">' + (ex || none) + "</div>";
return '<h2 class="n4-sh">Workouts · ' + t + '</h2><div class="n4-list">' + (ses || none) + "</div>" + (ex ? '<h2 class="n4-sh">Sets by exercise</h2><div class="n4-list">' + ex + "</div>" : "");
};
if (day) return make("D");
N4RK.forEach(r => lvLazy(out, r, () => make(r))); return lvLazy(out, "all", () => out.W);
}
{ const _go = ACT.n4go; ACT.n4go = function (el) {
const k = el.dataset.k; if (!PAGE || PAGE.kind !== "n4score" || !/^n4(sets|ex|workouts|m_\w+|lats|sdelts)$/.test(k)) return _go.apply(this, arguments);
const st = n4st(k), r0 = st.r; st.r = "D"; st.pick = null; openPage({ kind: k, day: PAGE.day || N4REAL, _r0: r0 }); };
const _bk = ACT.pageBack; ACT.pageBack = function () { if (PAGE && PAGE._r0 && N4ST[PAGE.kind]) N4ST[PAGE.kind].r = PAGE._r0; return _bk.apply(this, arguments); }; }
function lvNewDay() {
if (today() === N4REAL || activeSession() || ($("#sheet") && $("#sheet").classList.contains("on")) || $("#n4cal") || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")) return;
location.reload();
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") lvNewDay(); });
setInterval(lvNewDay, 20000);
(function lvWeighFill() {
if (!NF_DEMO) return;   // 15.27: no sample weigh-ins without ?demo=1
const ks = Object.keys(N4WT).sort(); let d = ks[ks.length - 1], v = N4WT[d]; const T = window.N4REAL;
while ((d = n4add(d, 1)) < T) { let a = (+d.replace(/-/g, "") * 2654435761) >>> 0; const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
if (r() < .22) continue; v = Math.round((v + .012 + (r() - .5) * .5) * 10) / 10; N4WT[d] = v; }
})();
function lvScale() {
const P = N4P.n4scale; if (!P || !P.i) return; const m = n4wmap(), T = N4REAL, td = n4dt(T), mon = n4wsd(), R = {};
const keys = Object.keys(m).filter(k => k <= T).sort(), last = keys[keys.length - 1], lv = last ? m[last] : 0;
const lbl = last === T ? "Today" : last ? LV_SAB[n4dt(last).getDay()] + " " + n4dt(last).getDate() + " " + LV_MAB[n4dt(last).getMonth()] : "Today";
const trail = vals => vals.map((v, i) => { if (!v) return 0; const w = vals.slice(Math.max(0, i - 6), i + 1).filter(Boolean); return Math.round(w.reduce((a, b) => a + b, 0) / w.length * 1000) / 1000; });
const before = d => { const k = keys.filter(q => q < d).pop(); return k ? m[k] : 0; };
const mk = (bars, xl, vl, tips, from, to) => { const nz = bars.filter(Boolean), a = Math.min(...nz, nz.length ? Infinity : lv || 60), b = Math.max(...nz, nz.length ? -Infinity : lv || 60); let lo = Math.floor(a - .2), hi = Math.ceil(b + .2);
if ((hi - lo) % 2) { if (a - lo < hi - b) lo--; else hi++; }
return { kind: "bars", line: true, fill: true, label: lbl, value: lv ? lv.toFixed(1) : "--", fv: v => v.toFixed(1), bars, av: trail(bars), min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: .66, xl, vl, tips, avg: nz.length ? { v: 0, text: "", label: "Average" } : null, cy: { pre: before(from), to, v: lv, live: last === T } }; };
const mean = ds => { const v = ds.map(d => m[d]).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 10) / 10 : 0; };
const w0 = n4add(T, -((td.getDay() + 7 - mon) % 7)), wk = [...Array(7)].map((_, i) => n4add(T, i - 6));   // 15.38: W is the last 7 days, so a new week never starts empty
const W = mk(wk.map(d => d > T ? 0 : (m[d] || 0)), wk.map((d, i) => ({ x: i / 7, t: LV_SAB[n4dt(d).getDay()], on: d === T })), [...Array(8)].map((_, i) => i / 7), wk.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]), wk[0], 7);
const mo = [...Array(30)].map((_, i) => n4add(T, i - 29));
const M = mk(mo.map(d => m[d] || 0), n4five(mo).xl, n4five(mo).vl, mo.map(d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()]), mo[0], 30);
const G = n4months(6, mon), H = Object.assign(mk(G.g.map(mean), G.xl, G.vl, G.g.map(q => "Week of " + n4dt(q[0]).getDate() + " " + LV_MAB[n4dt(q[0]).getMonth()]), G.from, G.g.length), { xs: G.xs, now: G.now });
const yr = [...Array(12)].map((_, i) => td.getFullYear() + "-" + String(i + 1).padStart(2, "0"));
const Y = mk(yr.map(y => mean(keys.filter(k => k.slice(0, 7) === y))), yr.map((y, i) => ({ x: i / 12, t: N4MON[i][0] })), [...Array(13)].map((_, i) => i / 12), yr.map((y, i) => N4MON[i].slice(0, 3) + " " + td.getFullYear()), yr[0] + "-01", td.getMonth() + td.getDate() / new Date(td.getFullYear(), td.getMonth() + 1, 0).getDate());
Object.assign(R, { W, M, "6M": H, Y }); ["W", "M", "6M"].forEach(k => { R[k + "_m"] = R[k]; });
P.i.ranges = R; LV_SCALE = M;
const B = P.i.below = {}; ["W", "M", "6M", "Y"].forEach(r => lvLazy(B, r, () => lvWgBelow(r, m, wk, keys))); lvLazy(B, "all", () => B.W);
}
const lvKg = v => v == null ? "--" : v.toFixed(1) + " kg";
const lvMean = (m, ds) => { const v = ds.map(d => m[d]).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
const lvWgDays = (m, ds) => ds.filter(d => m[d] != null).sort().reverse().map(d => { const x = n4dt(d);
return '<button class="n4-li n4-mr" data-a="lvWgDay" data-d="' + d + '"><div class="n4-m"><b>' + N4WD[x.getDay()] + "</b><span>" + x.getDate() + " " + LV_MAB[x.getMonth()] + "</span></div><em>" + lvKg(m[d]) + "</em>" + LV_RCH + "</button>"; }).join("");
function lvWgBelow(r, m, wk, keys) {
let h = "";
if (r === "W") h = lvWgDays(m, wk);
else if (r === "M") { const W = lvWeeks(); if (W.some(ds => ds.some(d => m[d] != null))) h = W.map((ds, i) => { const v = lvMean(m, ds), t = '<div class="n4-m"><b>Week ' + (i + 1) + "</b><span>" + lvSpan(ds) + "</span></div><em>" + lvKg(v) + "</em>";
return v != null ? '<button class="n4-li n4-mr" data-a="lvWgGrp" data-i="' + i + '">' + t + LV_RCH + "</button>" : '<div class="n4-li n4-mr n4-wk0">' + t + '<i class="n4-rch"></i></div>'; }).join(""); }
else { const T = N4REAL, ds = r === "Y" ? keys.filter(d => d.slice(0, 4) === T.slice(0, 4)) : lvRangeDays("6M").filter(d => m[d] != null), by = {}; ds.forEach(d => (by[d.slice(0, 7)] = by[d.slice(0, 7)] || []).push(d));
h = Object.keys(by).sort().reverse().map(k => '<button class="n4-li n4-mr" data-a="lvWgGrp" data-m="' + k + '" data-r="' + r + '"><div class="n4-m"><b>' + lvMonName(k) + "</b><span>" + lvPl(by[k].length, "weigh-in") + "</span></div><em>" + lvKg(lvMean(m, by[k])) + "</em>" + LV_RCH + "</button>").join(""); }
return h ? '<h2 class="n4-sh">Weigh-ins \u00b7 ' + (r === "W" ? "Last 7 days" : LV_TITLE[r]) + '</h2><div class="n4-list">' + h + "</div>" : "";
}
ACT.lvWgDay = el => { haptic(); openPage({ kind: "n4weighin", wsel: el.dataset.d }); };
ACT.lvWgGrp = el => { haptic(); openPage(el.dataset.m ? { kind: "n4wgrp", m: el.dataset.m, r: el.dataset.r } : { kind: "n4wgrp", wk: +el.dataset.i }); };
N4V.n4wgrp = () => {
const m = n4wmap(), wk = PAGE.wk != null, ds = wk ? lvWeeks()[PAGE.wk] : (PAGE.r === "Y" ? Object.keys(m) : lvRangeDays("6M")).filter(d => d.slice(0, 7) === PAGE.m && d <= N4REAL), v = lvMean(m, ds);
return n4wrap("n4scale", N4P.n4scale.h.replace(/<h1>[^<]*<\/h1>/, "<h1>" + (wk ? "Week " + (PAGE.wk + 1) : N4MON[+PAGE.m.slice(5) - 1] + " " + PAGE.m.slice(0, 4)) + "</h1>").replace(/<a class="n4-circ" data-a="n4wlog"[\s\S]*?<\/a>/, '<span class="n4-sp"></span>').replace('<div id="app"></div>',
'<div class="n4-hd"><span>' + (wk ? lvSpan(ds) : "Average") + "</span><b>" + (v == null ? "--" : v.toFixed(1)) + "<small>kg" + (wk ? " average" : "") + '</small></b></div><h2 class="n4-sh">Weigh-ins</h2><div class="n4-list">' + lvWgDays(m, ds) + '</div><div style="height:50px"></div>'));
};
let LV_SCALE = null;
function lvScaleCard(html) {
const r = LV_SCALE; if (!r) return html;
const nz = r.bars.concat(r.av || []).filter(Boolean), mid = nz.length ? (Math.min(...nz) + Math.max(...nz)) / 2 : 60, half = nz.length ? Math.max(.6, (Math.max(...nz) - Math.min(...nz)) / 2) * 1.12 : 1;   // 15.43: the line uses the whole card
const X = i => 4 + i * 310 / 29, Y = v => 96 - (v - mid) / half * 84, pts = [], apts = [];
let prev = null; r.bars.forEach((v, i) => { const u = v || prev; if (u) { pts.push([X(i), Y(u)]); apts.push([X(i), Y(r.av[i] || u)]); prev = u; } });
if (pts.length < 2) {   // 15.27: fewer than two weigh-ins, an empty graph with only the date axis
const mo0 = [...Array(30)].map((_, i) => n4add(N4REAL, i - 29)), lab0 = i => n4dt(mo0[i]).getDate() + " " + LV_MAB[n4dt(mo0[i]).getMonth()];
let tk0 = ""; for (let i = 0; i < 30; i++) tk0 += i === 0 || i === 15 || i === 29 ? '<line x1="' + X(i).toFixed(1) + '" x2="' + X(i).toFixed(1) + '" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>' : '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
const one = pts.length ? '<line x1="' + Math.max(4, pts[0][0] - 12).toFixed(1) + '" x2="' + pts[0][0].toFixed(1) + '" y1="' + pts[0][1].toFixed(1) + '" y2="' + pts[0][1].toFixed(1) + '" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>' : "";
const svg0 = '<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220">' + one + tk0
+ '<text x="3.0" y="215" class="n4-sct">' + lab0(0) + '</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' + lab0(15) + '</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' + lab0(29) + "</text></svg>";
const av0 = pts.length ? r.value : "--";
return html.replace(/<svg class="n4-scg"[\s\S]*?<\/svg>/, svg0)
.replace(/(<i class="n4-dot"><\/i>)[^<]*(<\/span><b class="n4-cc">)[\d.-]+/, "$1" + (pts.length ? r.label : "Today") + "$2" + r.value)
.replace(/(<i class="n4-dot n4-g"><\/i>Average<\/span><b>)[\d.-]+/, "$1" + av0);
}
const d = n4smooth(pts), da = n4smooth(apts), avg = Math.round(r.bars.filter(Boolean).reduce((a, b) => a + b, 0) / Math.max(1, r.bars.filter(Boolean).length) * 10) / 10;
const l = pts[pts.length - 1], mo = [...Array(30)].map((_, i) => n4add(N4REAL, i - 29)), lab = i => n4dt(mo[i]).getDate() + " " + LV_MAB[n4dt(mo[i]).getMonth()];
let tk = ""; for (let i = 0; i < 30; i++) tk += i === 0 || i === 15 || i === 29 ? '<line x1="' + X(i).toFixed(1) + '" x2="' + X(i).toFixed(1) + '" y1="193" y2="200" stroke="rgba(235,235,245,.45)" stroke-width="1" stroke-linecap="round"/>' : '<circle cx="' + X(i).toFixed(1) + '" cy="196.5" r=".9" fill="rgba(235,235,245,.32)"/>';
const svg = '<svg class="n4-scg" viewBox="0 0 318 220" preserveAspectRatio="none" width="100%" height="220"><defs><linearGradient id="n4scf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs>'
+ '<path d="' + d + " L" + l[0].toFixed(1) + " 192 L" + pts[0][0].toFixed(1) + ' 192 Z" fill="url(#n4scf)"/><path d="' + da + '" fill="none" stroke="rgba(235,235,245,.42)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'
+ '<path d="' + d + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' + tk
+ '<text x="3.0" y="215" class="n4-sct">' + lab(0) + '</text><text x="164.3" y="215" class="n4-sct" text-anchor="middle">' + lab(15) + '</text><text x="315.0" y="215" class="n4-sct" text-anchor="end">' + lab(29) + "</text></svg>";
return html.replace(/<svg class="n4-scg"[\s\S]*?<\/svg>/, svg)
.replace(/(<i class="n4-dot"><\/i>)[^<]*(<\/span><b class="n4-cc">)[\d.]+/, "$1" + r.label + "$2" + r.value)
.replace(/(<i class="n4-dot n4-g"><\/i>Average<\/span><b>)[\d.]+/, "$1" + avg.toFixed(1));
}
{ const _ly = n4layout; n4layout = function (h) { h = h.replace(/<!--c:m-[\w-]+-->[\s\S]*?<!--\/c-->/g, "").replace(/(<!--c:scale-->)([\s\S]*?)(<!--\/c-->)/, (_, a, b, c) => a + lvScaleCard(b) + c); return _ly.call(this, lvCal35(h)); }; }
{ const _cd = n4card; n4card = function (id) { let h = _cd.apply(this, arguments);
if (id.startsWith("m-")) h = h.replace('data-a="n4soon"', 'data-a="n4go" data-k="n4m_' + id.slice(2) + '"'); return h; }; }
["lats", "sidedelts"].forEach(k => { const o = k === "lats" ? "n4lats" : "n4sdelts"; Object.defineProperty(N4P, o, { configurable: true, enumerable: true, get: () => N4P["n4m_" + k] || N4PL[o], set: v => { N4PL[o] = v; } }); });
{ const _vd = vDash4; vDash4 = function () { lvSync(); return _vd.apply(this, arguments); }; }
{ const _vp = vPage4; vPage4 = function () { lvSync(); return _vp.apply(this, arguments); }; }
{ const _rb = rebuild; rebuild = function () {
if (!/[?&]demo=1/.test(location.search)) return _rb.apply(this, arguments);
const ev = EV; EV = []; try { return _rb.apply(this, arguments); } finally { EV = ev; } }; }
function lvCal35(h) {
const m = n4wmap(); let c = "";
for (let i = 34; i >= 0; i--) { const d = n4add(N4REAL, -i), st = n4wstate(m, d); c += '<i class="' + (st === "up" ? "n4-y" : st === "dn" ? "n4-dn" : st === "td" ? "n4-t" : "") + '"></i>'; }
return h.replace(/(<div class="n4-cal35">)[\s\S]*?(<\/div>)/g, "$1" + c + "$2");
}
if (!NF_DEMO) {
Object.keys(N4WT).forEach(k => delete N4WT[k]);
Object.keys(N4DAY).forEach(d => { Object.assign(N4DAY[d], { k: 0, kt: 0, st: 0, di: 0, el: 0 }); delete N4DAY[d]._kb; });
Object.keys(N4XH).forEach(k => delete N4XH[k]);
N4MEAS0.forEach(x => { x.v = 0; });
{ const _kc = n4kcal; n4kcal = function (rec, iso) {
const gd = typeof n4ghDay === "function" ? n4ghDay(iso) : null;
if (gd && (gd.h || gd.k != null || gd.kt != null)) return _kc.apply(this, arguments);
rec.k = 0; rec.kt = 0; return Array(96).fill(0); }; }
{ const _sl = n4sleep; n4sleep = function (d) { const gs = typeof n4ghDay === "function" && n4ghDay(d); return gs && gs.sl ? _sl.apply(this, arguments) : 0; }; }
}
const LV_W5M = { "Upper Chest": "Chest", "Mid Chest": "Chest", "Lower Chest": "Chest", "Lower Abs": "Abs", "Upper Abs": "Abs" };
let W5D = null;
function w5data() {
const key = N4TODAY + n4c().wkStart + ":" + Object.keys(S.sets).length; if (W5D && W5D.key === key) return W5D;
const D = lvDays(), first = Object.keys(D).sort()[0] || N4TODAY, weeks = [], lifts = {};
for (let ws = w5weekStart(first); ws <= N4TODAY; ws = addDays(ws, 7)) weeks.push({ s: ws, e: addDays(ws, 6), n: 0 });
for (let d = weeks[0].s; d <= N4TODAY; d = addDays(d, 1)) {
const W = weeks[Math.floor(daysBetween(weeks[0].s, d) / 7)], r = D[d]; if (!W || !r) continue; W.n += Object.keys(r.ses).length;
new Set(r.sets.filter(x => x.kg > 0).map(x => x.exId)).forEach(id => { lifts[id] = (lifts[id] || 0) + 1; });
}
let streak = 0; const need = brainStreakNeed(); for (let i = weeks.length - 1; i >= 0; i--) { if (weeks[i].n >= need) streak++; else if (i < weeks.length - 1 && !n7wkoff(weeks[i].s)) break; }   // 15.32: a streak week = at least 5 of 6 sessions (T73)
return W5D = { key, weeks, lifts, streak };
}
const FOCUS = {"squat":["Quads","Glutes"],"smith_squat":["Quads","Glutes"],"leg_press":["Quads"],"leg_press_high":["Glutes","Hamstrings"],"bulgarian":["Quads","Glutes"],"leg_ext":["Quads"],"leg_curl":["Hamstrings"],"rdl":["Hamstrings","Glutes"],"good_morning":["Hamstrings","Lower Back"],"hip_thrust":["Glutes"],"abductor":["Glutes"],"calf_standing":["Calves"],"calf_seated":["Calves"],"back_ext":["Lower Back"],"lunge":["Quads","Glutes"],"neck_flex":["Neck"],"neck_side":["Neck"],"neck_ext":["Neck"],"inc_smith_press":["Upper Chest"],"inc_db_press":["Upper Chest"],"mach_inc_press":["Upper Chest"],"mach_inc_fly":["Upper Chest"],"cable_fly_low":["Upper Chest"],"inc_bb_bench":["Upper Chest"],"landmine_press":["Upper Chest"],"flat_db_press":["Mid Chest"],"flat_smith":["Mid Chest"],"bb_bench":["Mid Chest"],"mach_chest_press":["Mid Chest"],"pec_deck":["Mid Chest"],"cable_fly_mid":["Mid Chest"],"pushup":["Mid Chest"],"cable_fly_high":["Lower Chest","Mid Chest"],"dip":["Lower Chest","Triceps"],"preacher_curl":["Biceps"],"incline_curl":["Biceps"],"db_curl":["Biceps"],"cable_curl":["Biceps"],"ez_curl":["Biceps"],"bayesian_curl":["Biceps"],"spider_curl":["Biceps"],"conc_curl":["Biceps"],"rope_hammer":["Biceps","Forearms"],"hammer_curl":["Biceps","Forearms"],"tri_overhead":["Triceps"],"tri_pushdown":["Triceps"],"rope_pushdown":["Triceps"],"skullcrusher":["Triceps"],"ez_skull":["Triceps"],"jm_press":["Triceps"],"cg_bench":["Triceps"],"db_oh_ext":["Triceps"],"cable_kickback":["Triceps"],"reverse_curl":["Forearms"],"wrist_curl":["Forearms"],"rev_wrist_curl":["Forearms"],"pullup":["Lats"],"chinup":["Lats"],"pulldown":["Lats"],"pulldown_close":["Lats"],"sa_pulldown":["Lats"],"rope_pullover":["Lats"],"straight_arm":["Lats"],"db_row":["Lats"],"meadows_row":["Lats"],"chest_sup_row":["Upper Back","Lats"],"cable_row":["Upper Back","Lats"],"mach_row":["Upper Back","Lats"],"tbar_row":["Upper Back","Lats"],"bb_row":["Upper Back","Lats"],"seal_row":["Upper Back","Lats"],"wide_cable_row":["Upper Back","Rear Delts"],"y_raise":["Upper Back","Traps"],"shrug":["Traps"],"bb_shrug":["Traps"],"deadlift":["Hamstrings","Glutes","Lower Back"],"cable_ohp_1arm":["Front Delts","Side Delts"],"bb_ohp":["Front Delts","Side Delts"],"db_ohp":["Front Delts","Side Delts"],"mach_shoulder_press":["Front Delts","Side Delts"],"arnold_press":["Front Delts","Side Delts"],"landmine_ohp":["Front Delts","Side Delts"],"cable_lat_raise":["Side Delts"],"db_lat_raise":["Side Delts"],"mach_lat_raise":["Side Delts"],"upright_row":["Side Delts","Traps"],"rev_pec_deck":["Rear Delts"],"db_rear_fly":["Rear Delts"],"face_pull":["Rear Delts"],"plank":["Abs"],"hang_leg_raise":["Abs"],"cable_crunch":["Abs"],"ab_wheel":["Abs"],"pallof":["Obliques"],"woodchop":["Obliques"],"copenhagen":["Adductors"],"hack_squat":["Quads"],"pendulum_squat":["Quads"],"front_squat":["Quads"],"goblet_squat":["Quads","Glutes"],"seated_leg_curl":["Hamstrings"],"lying_leg_curl":["Hamstrings"],"nordic_curl":["Hamstrings"],"db_rdl":["Hamstrings","Glutes"],"bb_hip_thrust":["Glutes"],"glute_kickback":["Glutes"],"cable_abduction":["Glutes"],"adductor":["Adductors"],"calf_leg_press":["Calves"],"smith_calf":["Calves"]};
const HOWTO = {"squat":{"how":"Set the bar in the rack at about chest height. Step under it and rest it on the meaty part of your upper back, not on your neck. Grip the bar a bit wider than your shoulders. Stand up, take two steps back, and set your feet about shoulder width apart with your toes turned out a little. Take a big breath into your belly and brace. Sit down and back, knees moving out over your toes, until your thighs are at least level with your knees. Drive up through your whole foot and breathe out near the top.","tips":"You should feel this mostly in the front of your thighs, with your glutes working hard out of the bottom. Think chest up, knees out, and push the floor away. A common mistake is letting your knees cave in, so push them out in line with your toes. Another is your heels lifting, so keep your weight in the middle of your foot. Do not let your lower back round at the bottom. Start light, and always squat inside a rack with the safety bars set just below your lowest point."},"smith_squat":{"how":"Set the bar at shoulder height and step under it so it rests on your upper back. Place your feet about shoulder width apart and a small step in front of the bar. Grip the bar just wider than your shoulders. Stand up and twist the bar to unhook it. Breathe in and brace your stomach. Bend your knees and sit down until your thighs are level with the floor or a little lower. Push up through your whole foot and breathe out as you stand. Twist the bar back onto the hooks when you finish.","tips":"You should feel this in the front of your thighs, with less work for your lower back than a free squat. Keep your chest up and push your knees out over your toes. If your heels lift, your feet are too close to the bar, so move them a little forward. If your lower back hurts, you may be going too deep or leaning too far back. Do not lock your knees hard at the top. Before you start, set the safety stops just below your lowest point so the bar cannot trap you."},"leg_press":{"how":"Sit in the machine with your back and hips flat against the pad. Place your feet in the middle of the plate, about shoulder width apart, toes pointing slightly out. Hold the side handles. Push the plate up and unlock the safety handles. Breathe in and slowly lower the plate by bending your knees toward your chest. Go down until your knees are at about a right angle or a bit deeper, as long as your lower back stays on the pad. Push the plate back up through your whole foot and breathe out.","tips":"You should feel this in the front of your thighs, with some glute work at the bottom. Think slow on the way down and strong on the way up. The most common mistake is going so deep that your hips curl up and your lower back peels off the pad, so stop just before that happens. Another mistake is letting your knees fall inward, so keep them in line with your toes. Never lock your knees straight at the top. Always lock the safety handles back in place before you get out."},"leg_press_high":{"how":"Sit in the machine with your back and hips flat against the pad. Place your feet high on the plate, wider than your shoulders, with your toes turned out a little. Hold the side handles, push the plate up and unlock the safety handles. Breathe in and lower the plate slowly, letting your knees move out and toward your chest. Go as deep as you can while your lower back stays on the pad. Drive the plate back up through your heels and breathe out as you push.","tips":"You should feel this in your glutes and the back of your thighs much more than in the front. Think push through the heels and squeeze your glutes as you press. If you feel it mostly in your quads, move your feet a little higher. If your toes lift or your heels come off, slow down and press through the heels. Do not let your lower back round off the pad at the bottom. Never lock your knees at the top, and always lock the safety handles before you get out."},"bulgarian":{"how":"Stand about two steps in front of a flat bench, facing away from it. Hold a dumbbell in each hand at your sides. Reach one foot back and rest the top of it on the bench. Your front foot should be far enough forward that your knee stays roughly over your foot at the bottom. Breathe in and lower straight down until your back knee is just above the floor. Push up through your front heel and breathe out. Do all your reps on one leg, then switch.","tips":"You should feel this mostly in the front thigh and glute of your front leg. Think straight down and straight up, like an elevator. If you wobble, start with lighter dumbbells and fix your eyes on one spot ahead. If your front heel lifts, step your front foot further out. If the back leg does the work, keep most of your weight on the front foot. Remember the weight logged is per dumbbell and the reps are per leg. Use a weight you can control, because falling sideways is the main risk."},"leg_ext":{"how":"Sit in the machine and adjust the back pad so your knees line up with the machine's pivot point. Set the lower pad so it rests on the front of your ankles, just above your feet. Hold the side handles and sit tall with your back against the pad. Breathe out and straighten your legs by lifting the pad up until your knees are almost fully straight. Pause and squeeze at the top for one second. Breathe in and lower the pad slowly back down until your knees are bent at about a right angle.","tips":"You should feel this only in the front of your thighs, with a strong squeeze at the top. Think lift with your thighs, not your hips. A common mistake is swinging the weight up fast, so use a weight you can pause with at the top. Another is your hips lifting off the seat, so hold the handles and stay seated. Lower slowly, taking about two to three seconds. Do not let the weight stack slam between reps. If your knees ache, check that they line up with the pivot point."},"leg_curl":{"how":"Lie face down on the machine, or sit in it if it is a seated version. Line your knees up with the machine's pivot point. Set the pad so it sits on the back of your lower legs, just above your heels. Hold the handles and press your hips into the pad. Breathe out and curl your heels toward your glutes as far as you can. Squeeze for a moment at the top. Breathe in and slowly lower the pad until your legs are almost straight.","tips":"You should feel this in the back of your thighs, with a strong squeeze near the top. Think heels to glutes and hips glued down. The most common mistake is your hips lifting off the pad to help the weight up, so lower the weight and press your hips down. Another is dropping the weight fast, so take about three seconds on the way back. Point your toes up toward your shins to get a stronger curl. Do not let your legs lock out hard at the bottom, keep a tiny bend."},"rdl":{"how":"Hold the bar with both hands just outside your thighs, palms facing you. Stand tall with your feet about hip width apart and a soft bend in your knees. Pull your shoulders back and brace your stomach. Breathe in and push your hips straight back, letting the bar slide down close to your thighs and shins. Keep your back flat. Go down until you feel a strong stretch in the back of your thighs, usually around knee height or a little lower. Drive your hips forward to stand tall and breathe out.","tips":"You should feel a deep stretch and pull in the back of your thighs, and your glutes squeezing as you stand. Think hips back, bar close, and keep your back flat. The biggest mistake is rounding your back to reach lower, so stop as soon as your back wants to round. Another is bending your knees too much, which turns it into a squat. Do not let the bar drift away from your legs. Keep your neck in line with your back by looking at the floor a little ahead of you."},"good_morning":{"how":"Sit on the end of a flat bench with your feet flat on the floor, a little wider than your hips. Rest a light bar on your upper back, the same spot as a squat, and hold it with both hands. Sit tall and brace your stomach. Breathe in and lean your upper body forward from your hips, keeping your back flat. Go down as far as you can without your back rounding, often until your chest is close to your thighs. Breathe out and sit back up tall.","tips":"You should feel this in your lower back muscles, with a light stretch through the glutes. Think long, flat back and hinge from your hips. The biggest mistake is rounding your back as you lean, so only go as low as you can stay flat. Another is using too much weight, so start with an empty bar or even a broomstick. Keep your chest proud and your eyes looking a little ahead. Move slowly both ways, no bouncing at the bottom. This is a light exercise, never chase heavy weight here."},"hip_thrust":{"how":"Sit on the machine with your upper back against the pad, just below your shoulder blades. Place your feet flat on the platform, about hip width apart. At the top, your shins should be close to straight up and down. Set the hip pad or belt across the crease of your hips. Tuck your chin and keep your ribs down. Breathe out and drive your hips up through your heels until your body is flat from knees to shoulders. Squeeze hard at the top for one second. Breathe in and lower slowly.","tips":"You should feel this mainly in your glutes, with the hardest squeeze at the top. Think push through your heels and squeeze your glutes together. A common mistake is arching your lower back at the top, so keep your chin tucked and ribs down. If you feel it in the front of your thighs, move your feet a little further out. If you feel it in your hamstrings, move them a little closer. Do not bounce off the bottom. Keep the movement smooth so your lower back stays safe."},"abductor":{"how":"Sit in the machine with your back against the pad. Place the outside of your knees against the pads and your feet on the foot rests. Set the start width so your legs begin close together. Hold the side handles and lean your upper body forward a little. Breathe out and push your knees out to the sides as far as you can. Pause for a moment at the widest point. Breathe in and let your legs come back in slowly until the weights almost touch.","tips":"You should feel this on the side and top of your hips, in the upper glute area. Think knees out and squeeze the side of your hips. Leaning forward a little helps the glutes do more of the work. A common mistake is letting the legs snap back in fast, so take two or three seconds on the way in. Another is using so much weight that you only move a few centimetres, so pick a weight you can push wide. Do not let the stack slam between reps."},"calf_standing":{"how":"Step onto the machine with the balls of your feet on the edge of the platform and your heels hanging off. Place your shoulders under the pads and stand tall with your knees straight but not locked. Feet should be about hip width apart, toes pointing forward. Breathe in and lower your heels slowly as far down as you can for a full stretch. Breathe out and push up onto your toes as high as you can. Hold at the top for two seconds, then lower slowly.","tips":"You should feel this in the back of your lower legs, burning near the top of each rep. Think full stretch at the bottom and a tall, hard squeeze at the top. The most common mistake is bouncing quickly through short reps, so slow down and pause at both ends. Another is bending your knees to help push, so keep your legs straight. Push through your big toe, not the outside of your foot. Keep a firm grip on the handles so you do not slip off the platform."},"calf_seated":{"how":"Sit on the machine with the balls of your feet on the foot plate and your heels hanging off. Set the knee pad so it rests firmly on top of your thighs, just above your knees. Release the safety lever. Breathe in and lower your heels slowly as far as they will go. Breathe out and push up onto your toes as high as you can. Pause at the top for a second. Lower back down slowly all the way on every rep.","tips":"You should feel this low in your calves, closer to your ankles than standing raises. Because your knees are bent, this works the lower calf muscle more. Think all the way down, all the way up. A common mistake is doing fast, short bounces, so slow down and use the full range. Another is lifting your heels only halfway, so push until you are high on your toes. Keep your feet pointing straight ahead. Always put the safety lever back on before you take your feet off the plate."},"back_ext":{"how":"Set the hip pad so the top of it sits just below your hip bones, letting you bend freely at the hips. Hook your heels under the foot pads. Cross your arms over your chest or lightly behind your head. Start with your body in a straight line. Breathe in and lower your upper body forward slowly by bending at the hips. Go down until you feel a stretch in your lower back and hamstrings. Breathe out and rise back up until your body is straight again.","tips":"You should feel this in your lower back, glutes and the back of your thighs. Think rise up until straight, then stop. The most common mistake is swinging up past straight and arching your back, which squeezes your spine, so stop when your body forms a line. Another is moving fast with momentum, so go slow both ways. Keep your chin tucked and your neck in line with your back. When body weight gets easy, hold a light plate against your chest instead of going faster."},"lunge":{"how":"Stand tall with a dumbbell in each hand at your sides and your feet about hip width apart. Take a long step forward with one leg. Breathe in and lower your body until both knees are bent at about a right angle and your back knee is just above the floor. Keep your chest up. Breathe out and push through your front heel to stand, bringing your back foot forward into the next step. Keep walking, switching legs each step, until you finish the reps for each leg.","tips":"You should feel this in the front of your thighs and your glutes, on the front leg. Think long step, chest up, drop straight down. If you lean forward a lot or your front heel lifts, take a longer step. If you feel wobbly, slow down and keep your feet a little wider apart, like walking on train tracks, not a tightrope. Do not let your front knee cave inward. Reps are per leg. Make sure you have a clear path with nothing to trip over."},"neck_flex":{"how":"Lie face up on a flat bench with your head and neck just off the end. Fold a towel and place it on your forehead, then rest a light plate on the towel. Hold the plate gently with both hands to keep it in place. Let your head lower back slowly a short way, only as far as feels comfortable. Breathe out and bring your chin up toward your chest by curling your neck forward. Breathe in and lower back slowly. Keep the movement small and smooth.","tips":"You should feel this in the front of your neck. Think slow, small nods, chin toward chest. The biggest mistake is using a heavy plate or jerking your head, so start very light, even just a towel or no weight at all. Another is dropping your head back too far, so only go a short way past level. Keep your shoulders flat on the bench so your neck does the work. Your neck is delicate, so stop right away if you feel sharp pain or dizziness."},"neck_side":{"how":"Lie on your side on a flat bench with your head and neck just off the end. Fold a towel and place it on the side of your head, then rest a light plate on the towel. Hold the plate gently with your top hand. Let your head lower slowly toward the floor a short way. Breathe out and lift your ear up toward your top shoulder. Breathe in and lower back slowly. Finish your reps, then turn over and do the other side.","tips":"You should feel this along the side of your neck. Think slow, small lifts, ear toward shoulder. The most common mistake is using too much weight or moving fast, so start with a very light plate or just a towel. Another is rolling your body to help, so keep your shoulders still and stacked. Do the same reps on each side. Your neck is delicate, so move gently and stop right away if you feel sharp pain, tingling or dizziness."},"inc_smith_press":{"how":"Set an adjustable bench to about 30 degrees and place it under the Smith bar. Lie back so the bar is above your upper chest, just below your collarbone. Plant your feet flat on the floor. Grip the bar a little wider than your shoulders and pull your shoulder blades back and down. Twist the bar to unhook it. Breathe in and lower the bar slowly until it lightly touches just below your collarbone. Breathe out and press the bar back up until your arms are almost straight.","tips":"You should feel this in the upper part of your chest, with some front shoulder and triceps help. Think shoulder blades pinned back, chest up, and press up. A common mistake is bouncing the bar off your chest, so touch lightly and pause. Another is letting your elbows flare straight out to the sides, so keep them about 45 degrees from your body. If you feel it mostly in your shoulders, lower the bench angle a little. Set the safety stops just above your chest before you start."},"inc_db_press":{"how":"Set an adjustable bench to about 30 degrees. Sit down with a dumbbell resting on each thigh. Lie back and use your knees to help lift the dumbbells up beside your chest. Plant your feet flat on the floor and pull your shoulder blades back and down. Start with your arms pressed up above your upper chest. Breathe in and lower the dumbbells slowly, elbows about 45 degrees from your body, until they are level with your chest. Breathe out and press them back up.","tips":"You should feel this in your upper chest, with some help from your front shoulders and triceps. Think lower slowly, deep stretch, then press up and slightly in. A common mistake is flaring your elbows straight out, which strains the shoulders, so keep them tucked at about 45 degrees. Another is cutting the range short, so lower until you feel a good stretch. Do not clank the dumbbells together at the top. The weight logged is per dumbbell. When done, bring them to your chest and sit up with them on your thighs."},"flat_db_press":{"how":"Sit on a flat bench with a dumbbell resting on each thigh. Lie back and use your knees to help lift the dumbbells beside your chest. Plant your feet flat on the floor. Pull your shoulder blades back and down into the bench, and keep them there the whole set. Press the dumbbells up above your chest. Breathe in and lower them slowly, elbows about 45 degrees from your body, until they are level with your chest. Breathe out and press them back up.","tips":"You should feel this across the middle of your chest, with your triceps helping. Think shoulder blades squeezed down into the bench, then push the dumbbells up and slightly together. A common mistake is letting your shoulders roll forward at the top, so keep your shoulder blades pinned. Another is flaring your elbows wide, so keep them at about 45 degrees. Lower slowly, taking about two seconds. Do not drop the dumbbells to the sides at the end. Bring them to your chest and sit up with them."},"mach_inc_press":{"how":"Adjust the seat so the handles start level with your upper chest. Sit with your back flat against the pad and your feet flat on the floor. Grip the handles with your palms facing down or in, depending on the machine. Pull your shoulder blades back and down. Breathe out and press the handles forward until your arms are almost straight. Breathe in and let the handles come back slowly until you feel a stretch across your chest.","tips":"You should feel this in your upper chest, with your front shoulders and triceps helping. Think chest up, shoulders down, and push through your palms. If you feel it mostly in your shoulders, the seat is likely too low, so raise it so the handles start at upper chest height. A common mistake is letting your shoulders lift off the pad, so keep your back flat. Another is letting the weight snap back, so control the return for about two seconds. Do not lock your elbows hard at the end."},"mach_inc_fly":{"how":"Adjust the seat so the handles line up with your upper chest. Sit with your back flat against the pad and your feet on the floor. Grab the handles with a slight bend in your elbows, and keep that same bend the whole time. Pull your shoulder blades back. Breathe out and bring your hands together in a wide hugging motion, moving them up and in. Squeeze for one second where your hands meet. Breathe in and let your arms open back out slowly until you feel a stretch.","tips":"You should feel this in your upper chest, with a strong squeeze when your hands come together. Think hug a big tree and squeeze your chest. Keep soft elbows, but do not let them bend more and more, or it turns into a press. A common mistake is opening too far back at the stretch, which strains the front of the shoulder, so stop when your hands are level with your body. Another is rushing, so take two seconds on the way back. Keep your back on the pad."},"cable_fly_low":{"how":"Set both cable pulleys to the lowest position and attach a handle to each. Grab one handle in each hand and step forward into the middle so there is tension on the cables. Stand with one foot slightly in front of the other and lean forward just a little. Start with your arms down and out to the sides, palms facing forward, elbows slightly bent. Breathe out and sweep your hands up and in until they meet in front of you at about chin height. Breathe in and lower slowly.","tips":"You should feel this in the upper part of your chest, near your collarbones. Think scoop up and in, hands finishing at chin height. Keep a slight bend in your elbows the whole time. A common mistake is pulling with your arms and turning it into a curl, so keep the elbow angle fixed. Another is shrugging your shoulders up as your hands rise, so keep your shoulders down and back. Lower slowly and feel the stretch. Stand steady with a split stance so the cables do not pull you off balance."},"pec_deck":{"how":"Adjust the seat so the handles are level with the middle of your chest. Sit with your back flat against the pad and feet on the floor. Grab the handles, or place your forearms on the pads, with a slight bend in your elbows. Pull your shoulder blades back. Breathe out and bring the handles together in front of your chest in a hugging motion. Squeeze for a full second in the middle. Breathe in and let your arms open back out slowly until you feel a stretch.","tips":"You should feel this across your chest, strongest when your hands meet. Think squeeze your chest together, not push with your arms. A common mistake is slamming the pads together, so bring them in under control and pause. Another is letting your shoulders roll forward, so keep your back on the pad and chest up. Do not let your arms swing too far back at the stretch, stop when your hands are level with your body. Control the return for about two seconds so the weight stack does not crash."},"flat_smith":{"how":"Place a flat bench under the Smith bar. Lie back so the bar is right above the nipple line of your chest. Plant your feet flat on the floor. Grip the bar a little wider than your shoulders. Squeeze your shoulder blades back and down into the bench. Twist the bar to unhook it. Breathe in and lower the bar slowly until it lightly touches your chest at the nipple line. Breathe out and press it back up until your arms are almost straight.","tips":"You should feel this across the middle of your chest, with your triceps and front shoulders helping. Think shoulder blades squeezed back, chest up, and press the bar away. A common mistake is letting the bar touch too high near your neck, so check the bench position before you start. Another is flaring your elbows straight out, so keep them about 45 degrees from your body. Do not bounce the bar off your chest. Always set the safety stops just above your chest so the bar cannot pin you."},"dip":{"how":"Grab the parallel bars and jump or step up so your arms are straight and holding your body up. Bend your knees and cross your ankles behind you. Lean your upper body forward a little to put the work on your chest. Breathe in and lower yourself slowly by bending your elbows, letting them go back and slightly out. Stop when your upper arms are level with the floor. Breathe out and push yourself back up until your arms are straight again.","tips":"You should feel this in your lower chest, with your triceps and front shoulders helping. Think lean forward, lower slowly, then push the bars down and away. The most common mistake is going too deep, which can strain the front of your shoulders, so stop when your upper arms are level. Another is swinging or kicking, so keep your body still. If you cannot do clean reps yet, use an assisted dip machine. Keep your shoulders down away from your ears, not shrugged up."},"pushup":{"how":"Place your hands on the floor a little wider than your shoulders, fingers pointing forward. Step your feet back so your body forms one straight line from your head to your heels. Squeeze your glutes and brace your stomach. Breathe in and lower your chest toward the floor, elbows going back at about 45 degrees from your body. Go down until your chest is just above the floor. Breathe out and push the floor away until your arms are straight again.","tips":"You should feel this in your chest, with your triceps and front shoulders helping. Think one straight plank, chest to the floor, then push the floor away. The most common mistake is letting your hips sag, so squeeze your glutes and stomach the whole time. Another is sticking your hips up high, so keep a straight line. Do not flare your elbows straight out to the sides. If full reps are too hard, put your hands on a bench. Keep your neck in line, looking at the floor."},"preacher_curl":{"how":"Adjust the seat so your armpits rest on the top of the angled pad. Sit down and lay the back of your upper arm flat on the pad. Hold a dumbbell with your palm facing up. Start with your arm almost straight but not fully locked. Breathe out and curl the dumbbell up toward your shoulder, keeping your upper arm flat on the pad. Squeeze at the top. Breathe in and lower the dumbbell slowly until your arm is almost straight again.","tips":"You should feel this in the front of your upper arm, especially near the bottom of each rep. Think upper arm glued to the pad, only the forearm moves. The most common mistake is lifting your elbow or shoulders off the pad to swing the weight, so pick a lighter dumbbell. Another is dropping fast at the bottom, so lower slowly for about three seconds. Do not fully lock out at the bottom, because the stretched position puts strain on the elbow. Stop just before your arm goes straight."},"incline_curl":{"how":"Set an incline bench to about 45 degrees. Sit back with your head and upper back on the pad and a dumbbell in each hand. Let your arms hang straight down behind your body, palms facing forward. Keep your upper arms still. Breathe out and curl both weights up by bending only at the elbows. Stop when your forearms are close to straight up and down. Breathe in and lower slowly until your arms are fully straight again, with a deep stretch at the bottom.","tips":"You should feel a big stretch in the front of your upper arm at the bottom and a hard squeeze in your biceps at the top. Think elbows stay behind you, curl with your pinkies slightly higher, and take three seconds on the way down. A common mistake is letting your elbows swing forward to finish the rep. Fix it by going lighter. Another mistake is lifting your head and shoulders off the pad. Start light, because the stretch puts a lot of load on the elbow and shoulder."},"db_curl":{"how":"Stand tall with your feet about hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing forward. Pin your elbows to your sides and brace your stomach. Breathe out and curl the weights up toward your shoulders, bending only at the elbows. Squeeze at the top for a moment. Breathe in and lower the weights slowly until your arms are fully straight. You can curl both arms together or one at a time.","tips":"You should feel your biceps working hard, not your shoulders or lower back. Keep your elbows still at your sides, turn your little finger up a little at the top, and lower slowly, because the lowering half builds the arm. The most common mistake is swinging your body to get the weight up. Fix it by standing against a wall or using lighter dumbbells. Another mistake is cutting the bottom short, so straighten your arms fully. Keep your wrists straight to protect them."},"rope_hammer":{"how":"Attach a rope to the low pulley of a cable machine. Stand facing the machine, about half a step back, feet hip-width apart. Hold one end of the rope in each hand with your thumbs pointing up and your palms facing each other. Pin your elbows to your sides. Breathe out and curl the rope up toward your shoulders, keeping your thumbs up the whole way. Squeeze at the top. Breathe in and lower slowly until your arms are straight.","tips":"You should feel the outer side of your upper arm and the top of your forearm working, which builds arm thickness. Keep your thumbs pointing up, elbows glued to your sides, and pull the rope ends apart slightly at the top. A common mistake is leaning back to lift more weight. Fix it by standing tall and choosing a lighter weight. Another mistake is letting the weight stack slam at the bottom, so control the lowering. Keep your wrists straight so they do not bend back."},"cable_curl":{"how":"Attach a straight or EZ bar to the low pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the bar with your palms facing up, hands about shoulder-width apart. Step back slightly so the cable is tight. Pin your elbows to your sides. Breathe out and curl the bar up toward your chest. Stop just short of the top, where the pull is still on. Breathe in and lower slowly until your arms are straight.","tips":"You should feel steady pull on your biceps the whole set, because the cable never lets the tension drop. Keep your elbows still, stop just before the top so the muscle keeps working, and lower slowly for two to three seconds. A common mistake is letting your elbows drift forward at the top, which takes work off the biceps. Fix it by keeping your upper arms by your sides. Another mistake is rocking your hips. Brace your stomach and keep your wrists straight to protect them."},"hammer_curl":{"how":"Stand tall with your feet hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing your legs and your thumbs pointing forward. Pin your elbows to your sides and brace your stomach. Breathe out and curl the weights up toward your shoulders, keeping your thumbs up the whole way. Squeeze at the top. Breathe in and lower slowly until your arms are fully straight. You can lift both arms together or one at a time.","tips":"You should feel the outer part of your upper arm and the top of your forearm working. Keep your thumbs pointing up the whole time, elbows still, and lower slowly. A common mistake is swinging the weights up with your body. Fix it by standing tall and going a little lighter. Another mistake is letting the dumbbells cross over your body, so curl them straight up beside you. Keep your wrists in line with your forearms so they do not bend."},"tri_overhead":{"how":"Attach a rope to a cable set at about head height or lower. Hold the rope ends, turn around so you face away from the machine, and step forward into a split stance. Lean forward slightly. Bring your hands behind your head with your elbows bent and pointing forward. Breathe out and straighten your arms forward and up until they are almost locked. Breathe in and bend your elbows slowly, letting your hands go back behind your head for a full stretch.","tips":"You should feel a deep stretch along the back of your upper arm at the bottom, which is what makes this move so good. Keep your elbows pointing forward and close to your head, move only at the elbow, and pause in the stretch. A common mistake is letting your elbows flare out wide. Fix it by using a lighter weight. Another mistake is arching your lower back, so brace your stomach and keep your ribs down. Ease into the stretch to protect your elbows."},"tri_pushdown":{"how":"Attach a straight or V-shaped bar to the high pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the bar with your palms facing down. Lean forward just a little. Pin your elbows to your sides with your forearms about level with the floor. Breathe out and push the bar down until your arms are fully straight. Squeeze for a moment. Breathe in and let the bar come back up slowly until your forearms are level again.","tips":"You should feel the back of your upper arms doing all the work. Keep your elbows pinned to your sides, move only your forearms, and lock your arms out fully at the bottom. The most common mistake is letting your elbows move forward and back, which turns it into a shoulder move. Fix it by using less weight. Another mistake is leaning over the bar and pushing with your body. Stand tall with your stomach braced. Keep your wrists straight so they stay safe."},"rope_pushdown":{"how":"Attach a rope to the high pulley of a cable machine. Stand facing the machine, feet hip-width apart, and hold the rope ends with your thumbs on top. Lean forward slightly. Pin your elbows to your sides with your forearms about level with the floor. Breathe out and push the rope down, spreading the two ends apart at the bottom as your arms straighten fully. Squeeze hard. Breathe in and let the rope rise slowly until your forearms are level again.","tips":"You should feel a strong squeeze on the outer back of your upper arms at the bottom. Keep your elbows pinned, push down then out, and hold the squeeze for a second. A common mistake is letting your elbows drift forward or flare as you push. Fix it by going lighter and keeping your upper arms still. Another mistake is cutting the bottom short, so straighten your arms fully every rep. Control the way up so the stack does not yank your arms."},"skullcrusher":{"how":"Lie on a flat bench with your feet flat on the floor and a dumbbell in each hand. Press the weights straight up over your chest with your palms facing each other. Now tilt your upper arms back a little so your elbows point up and slightly back. Breathe in and bend your elbows slowly, lowering the dumbbells down beside and behind your head. Stop when you feel a good stretch. Breathe out and straighten your arms back to the start.","tips":"You should feel the back of your upper arms stretching at the bottom and working hard on the way up. Lower behind your head, not to your face, keep your elbows pointing up, and move only at the elbow. A common mistake is letting your elbows flare out to the sides. Fix it by keeping them shoulder-width apart and using lighter weights. Another mistake is moving your upper arms back and forth. Lower slowly and stay in control so the weights stay well away from your face."},"reverse_curl":{"how":"Stand tall with your feet hip-width apart and a dumbbell in each hand. Let your arms hang by your sides with your palms facing behind you, so your grip is palms down. Pin your elbows to your sides. Breathe out and curl the weights up toward your shoulders, keeping your palms facing down and your wrists straight. Squeeze at the top. Breathe in and lower slowly until your arms are fully straight.","tips":"You should feel the top of your forearms and the outer part of your upper arm working. Go lighter than you think, keep your wrists flat and in line with your forearms, and keep your elbows still. A common mistake is letting your wrists bend down as you lift. Fix it by using less weight and squeezing the handle firmly. Another mistake is swinging your body. Stand tall and move slowly. Stop if you feel sharp pain in your wrist or elbow."},"wrist_curl":{"how":"Sit on the end of a bench with your feet flat. Hold a dumbbell in each hand with your palms facing up. Rest your forearms on your thighs so your wrists hang just past your knees. Breathe in and let the weights roll down slowly as your wrists bend toward the floor. Breathe out and curl your wrists up as high as you can, keeping your forearms flat on your legs. Squeeze at the top, then lower again. This is a small movement.","tips":"You should feel a burn in the inside of your forearms. Keep your forearms glued to your thighs, move only at the wrist, and use the full small range from fully down to fully up. A common mistake is lifting your forearms off your legs to help the weight up. Fix it by going lighter. Another mistake is moving too fast. Use slow, smooth reps. Start light, because wrists are small joints and do not like heavy jerks."},"pullup":{"how":"Grab the bar with your palms facing away from you, hands a bit wider than your shoulders. Hang with your arms fully straight in a dead hang. Squeeze your stomach and keep your legs still, crossed or straight. Breathe out and pull yourself up by driving your elbows down toward your ribs. Keep going until your chin is clearly over the bar. Breathe in and lower yourself slowly all the way back to a full dead hang before the next rep.","tips":"You should feel your lats, the big muscles down the sides of your back, doing most of the work. Start each rep by pulling your shoulders down, think elbows to your back pockets, and lower slowly. A common mistake is half reps that stop short of the bar or the bottom. Fix it by doing fewer full reps. Another mistake is kicking or swinging. If you swung to get up, count that set as a cheat set. Never drop fast into the bottom, so your shoulders stay safe."},"chinup":{"how":"Grab the bar with your palms facing you, hands about shoulder-width apart. Hang with your arms fully straight in a dead hang. Squeeze your stomach and keep your legs still. Breathe out and pull yourself up by driving your elbows down toward your sides. Keep going until your chin is clearly over the bar. Breathe in and lower yourself slowly back down to a full dead hang before the next rep.","tips":"You should feel your lats along the sides of your back and your biceps working together. Pull your shoulders down before you bend your arms, keep your chest up toward the bar, and lower slowly for two to three seconds. A common mistake is stopping halfway down. Fix it by returning to a full dead hang each rep. Another mistake is swinging your legs to get up. Keep your body still and do fewer clean reps. Avoid dropping fast at the bottom to protect your elbows and shoulders."},"pulldown":{"how":"Sit at the lat pulldown machine and set the thigh pad so your legs are locked in snugly. Grab the bar with your palms facing away, hands a bit wider than your shoulders. Sit tall with your chest up and lean back just slightly. Breathe out and pull the bar down to the top of your chest by driving your elbows down toward your sides. Squeeze for a moment. Breathe in and let the bar rise slowly until your arms are fully straight.","tips":"You should feel your lats, along the sides of your back, pulling the weight. Think about driving your elbows down, not back, keep your chest up, and let your arms stretch fully at the top. A common mistake is leaning way back and turning it into a row. Fix it by staying almost upright. Another mistake is pulling the bar behind your neck, so always pull to the front. Do not let the weight yank you up, so control every rep on the way up."},"pulldown_close":{"how":"Attach a close neutral-grip handle, where your palms face each other, to the lat pulldown. Sit down and set the thigh pad so your legs are held snugly. Grab the handle and sit tall with your chest up. Lean back just a touch. Breathe out and pull the handle down to the bottom of your chest, driving your elbows down and close to your sides. Squeeze. Breathe in and let it rise slowly until your arms are fully straight and you feel a stretch.","tips":"You should feel your lats working low down near your waist and a stretch under your armpits at the top. Lead with your elbows, keep your chest up to meet the handle, and pause for a second at the bottom. A common mistake is rocking your body back and forth to move the weight. Fix it by using less weight and staying still. Another mistake is shrugging your shoulders up at the top. Keep them down and away from your ears to protect your shoulders."},"rope_pullover":{"how":"Attach a rope to the high pulley of a cable machine. Hold the rope ends, step back a couple of steps and hinge forward at your hips with a flat back. Start with your arms out in front of you at about head height, almost straight with a soft bend in your elbows. Breathe out and sweep the rope down in an arc until your hands reach your thighs. Squeeze. Breathe in and let your arms rise back up slowly until you feel a stretch.","tips":"You should feel your lats doing the work, not your triceps or chest. Keep your elbows soft but fixed, sweep in a big arc, and control the way up. This is not a heavy move, so pick a weight you can move smoothly. A common mistake is bending your elbows and turning it into a pushdown. Fix it by using less weight. Another mistake is rounding your back. Keep your back flat and your stomach braced so your lower back stays safe."},"chest_sup_row":{"how":"Set an incline bench to about 30 to 45 degrees. Lie face down with your chest on the pad and your feet on the floor. Hold a dumbbell in each hand with your arms hanging straight down. Breathe out and row the weights up by pulling your elbows back past your body. Squeeze your shoulder blades together at the top. Breathe in and lower slowly until your arms are straight and your shoulders stretch forward.","tips":"You should feel your upper and middle back working, between and around your shoulder blades. Keep your chest on the pad, pull with your elbows, and pause for a second at the top. Because the bench holds you, there is zero strain on your lower back. A common mistake is lifting your chest off the pad to jerk the weight up. Fix it by going lighter. Another mistake is shrugging your shoulders up. Keep your neck relaxed and your shoulders down."},"cable_row":{"how":"Sit at the seated cable row machine with your feet on the footplate and your knees slightly bent. Hold the neutral-grip handle, palms facing each other. Sit tall with your chest up and your arms straight in front of you. Breathe out and pull the handle to your belly button, driving your elbows back close to your body. Squeeze your shoulder blades together. Breathe in and let your arms straighten slowly, letting your shoulders reach forward a little for a stretch.","tips":"You should feel your middle and upper back squeezing at the end of each pull. Keep your chest up, pull with your elbows, and pause for a second when the handle touches your stomach. A common mistake is rocking your whole body back and forth. Fix it by using less weight and keeping your body still. Another mistake is rounding your lower back at the front. Stay tall from your hips. Keep your stomach braced so your lower back stays safe."},"db_row":{"how":"Put your left knee and left hand on a flat bench. Plant your right foot on the floor beside the bench. Keep your back flat, about level with the floor. Hold a dumbbell in your right hand with your arm hanging straight down. Breathe out and pull the dumbbell up toward your hip, keeping your elbow close to your body. Squeeze at the top. Breathe in and lower it slowly until your arm is straight. Finish all reps, then switch sides.","tips":"You should feel your upper back and the side of your back working. Pull toward your hip, not your chest, think elbow to back pocket, and keep your shoulders level. A common mistake is twisting your body open to heave the weight up. Fix it by going lighter and keeping your hips and shoulders square to the floor. Another mistake is rounding your back. Keep it flat with your stomach braced. Let the bench take your weight so your lower back stays safe."},"straight_arm":{"how":"Attach a straight bar or rope to the high pulley of a cable machine. Stand facing it, step back, and hinge forward a little at your hips. Hold the bar with your palms facing down and your arms almost locked out in front of you at head height. Breathe out and sweep the bar down in an arc until it touches your thighs. Squeeze. Breathe in and let the bar rise slowly back up until you feel a stretch under your arms.","tips":"You should feel your lats, along the sides of your back, doing all the work. Keep your arms almost locked, push down with your palms, and squeeze hard when the bar reaches your thighs. A common mistake is bending your elbows, which turns it into a triceps pushdown. Fix it by going lighter. Another mistake is bending far forward and using your body weight. Keep your torso still and your stomach braced. Control the way up so your shoulders stay safe."},"y_raise":{"how":"Set an incline bench to about 30 to 45 degrees. Lie face down with your chest on the pad. Hold a light dumbbell in each hand with your arms hanging straight down and your thumbs pointing up. Breathe out and raise your arms up and out in front of you in a Y shape, until they are in line with your body. Hold for a moment. Breathe in and lower them slowly back down.","tips":"You should feel the middle of your back and the lower part of your traps working, not the top of your shoulders. Keep your thumbs up, pull your shoulder blades down and back, and pause at the top. Use light dumbbells, even 2 to 5 kg is plenty. A common mistake is shrugging your shoulders up to your ears. Fix it by going lighter and thinking shoulders down. Another mistake is swinging. Move slowly so your shoulders stay healthy."},"shrug":{"how":"Stand tall with your feet hip-width apart and a heavy dumbbell in each hand. Let your arms hang straight by your sides with your palms facing your legs. Keep your chest up and your arms straight. Breathe out and lift your shoulders straight up toward your ears as high as you can. Hold the squeeze for a second. Breathe in and lower your shoulders slowly all the way down for a full stretch.","tips":"You should feel the traps, the muscles between your neck and shoulders, squeezing hard at the top. Go straight up and down, hold each rep at the top, and let your shoulders drop fully at the bottom. A common mistake is rolling your shoulders in circles. Fix it by moving only up and down. Another mistake is bending your elbows to pull the weight. Keep your arms straight like hooks. Keep your head still and looking forward to protect your neck."},"cable_ohp_1arm":{"how":"Set a cable to the low pulley and attach a single handle. Stand side-on or facing away, feet about shoulder-width apart, and bring the handle up to your shoulder with your palm facing forward or in. Brace your stomach and squeeze your bum. Breathe out and press the handle straight up until your arm is straight above you. Breathe in and lower it slowly back to your shoulder. Finish all reps, then switch arms.","tips":"You should feel the front and side of your shoulder working, with your stomach working to keep you steady. Press straight up, keep your wrist stacked over your elbow, and stand tall without leaning. A common mistake is leaning your body away from the working arm. Fix it by using less weight and bracing harder. Another mistake is arching your lower back. Keep your ribs down and your bum squeezed. Do the same reps on both arms so they stay even."},"bb_ohp":{"how":"Set the bar in a rack at about shoulder height. Grab it with your hands just outside your shoulders, palms facing forward. Unrack it so it rests on the front of your shoulders, elbows slightly in front of the bar. Stand with your feet hip-width apart. Squeeze your bum, brace your stomach, and keep your ribs down. Take a big breath, then press the bar straight up, moving your head back slightly so the bar passes your face. Lock out overhead and breathe out. Lower it slowly back to your shoulders.","tips":"You should feel your shoulders and triceps pushing, with your whole body tight. Squeeze your bum and keep your ribs down so your lower back does not arch, push your head through once the bar passes your face, and keep the bar path straight. A common mistake is leaning back to push. Fix it by using less weight. Another mistake is pressing the bar out in front of you. Keep it over your middle foot. Always use a rack so you never have to lift the bar from the floor."},"db_ohp":{"how":"Set a bench upright, at or just below straight up. Sit with your back flat against the pad and your feet flat on the floor. Hold a dumbbell in each hand at shoulder height, palms facing forward, elbows slightly in front of your body. Breathe out and press the weights straight up until your arms are almost locked above your head. Breathe in and lower them slowly back down to shoulder height. The weight you log is per dumbbell.","tips":"You should feel your shoulders working, mostly the front and sides, with your triceps helping. Keep your back flat on the bench, press up and slightly in, and lower to about chin height for a full range. A common mistake is arching your back off the pad to push more weight. Fix it by going lighter. Another mistake is flaring your elbows straight out to the sides. Keep them a little forward. Get the weights to your shoulders carefully before you start."},"cable_lat_raise":{"how":"Attach an ankle cuff to the low pulley and wrap it around your wrist. Stand side-on to the machine with the cable running behind your body. Step away so the cable is tight. Hold the machine with your free hand for balance. With a slight bend in your elbow, breathe out and raise your arm out to the side, leading with your elbow, until it reaches shoulder height. Breathe in and lower it slowly. Finish all reps, then switch arms.","tips":"You should feel the side of your shoulder burning, not your traps or neck. Lead with your elbow, think about reaching out wide, not up, and stop at shoulder height. The cuff takes your grip out of it so your shoulder does all the work. A common mistake is shrugging as you lift. Fix it by keeping your shoulder down and using less weight. Another mistake is leaning away to swing it up. Stay still and move slowly to keep your shoulder joint safe."},"db_lat_raise":{"how":"Stand tall with your feet hip-width apart and a light dumbbell in each hand. Let your arms hang by your sides with a slight bend in your elbows. Lean forward just a little. Breathe out and raise your arms out to the sides, leading with your elbows, until they reach shoulder height. Pause for a moment. Breathe in and lower the weights slowly back down to your sides.","tips":"You should feel the side of your shoulders burning. Lead with your elbows, keep your little finger level with your thumb or a touch higher, and stop at shoulder height. The most common mistake is swinging the weights up with your body. Fix it by picking lighter dumbbells and moving slowly. Another mistake is shrugging your shoulders up to your ears. Keep them down. Lifting much higher than shoulder height or swinging hard can strain your shoulder, so stay controlled."},"rev_pec_deck":{"how":"Sit facing the pec deck machine with your chest against the pad. Set the seat so the handles are at shoulder height. Set the arms to the reverse position. Grab the handles with your palms facing in or down and your arms almost straight in front of you. Breathe out and push your arms out and back in a wide arc until they are in line with your body. Pause. Breathe in and let your arms return slowly to the front.","tips":"You should feel the back of your shoulders working, not the middle of your back. Push out with the back of your shoulder, not by squeezing your shoulder blades together, keep your arms almost straight, and pause at the end. A common mistake is pinching your shoulder blades, which moves the work to your upper back. Fix it by using less weight and thinking about reaching wide. Another mistake is jerking the handles. Keep your chest on the pad and move slowly to protect your shoulders."},"face_pull":{"how":"Set a cable pulley at about head height and clip on a rope. Grab the rope ends with your palms facing down. Step back until your arms are straight and the weight lifts off the stack. Stand tall with a soft bend in your knees. Breathe out as you pull the rope toward your forehead, splitting the ends apart and driving your elbows high and wide. Finish with your knuckles pointing up at the ceiling. Hold for one second, then breathe in as you let your arms go straight again.","tips":"You should feel this in the back of your shoulders and between your shoulder blades. Think about pulling the rope apart, not just back. Keep your elbows at least as high as your hands. Turn your knuckles to the ceiling at the end, which keeps your shoulders back. A common mistake is leaning back and using your body to yank the weight. Fix it by going lighter and standing still. Another mistake is shrugging up to your ears, so keep your neck long. Use a light weight and smooth reps to protect your shoulders."},"plank":{"how":"Lie face down on the floor. Put your forearms on the ground with your elbows right under your shoulders. Stretch your legs back and rest on your toes, feet about hip width apart. Lift your body off the floor so you make one straight line from your head to your heels. Squeeze your glutes and pull your ribs down toward your hips. Look at the floor just in front of your hands. Breathe slowly and steadily the whole time. Hold for the full time, then lower your knees to rest.","tips":"You should feel your stomach working hard, with some work in your glutes and shoulders too. Squeeze your glutes like you are holding a coin. Tuck your ribs down so your lower back stays flat. Push the floor away with your forearms. The most common mistake is letting your hips sag, which puts stress on your lower back. Another is pushing your hips up high, which makes it too easy. Use a mirror or a video to check your line. Stop the set if your lower back starts to ache."},"hang_leg_raise":{"how":"Grab a pull-up bar with an overhand grip, hands about shoulder width apart. Hang with your arms straight and your feet off the floor. Pull your shoulders down a little so you are not hanging loose. Breathe out and curl your hips up as you lift your legs. Bend your knees if straight legs are too hard. Bring your knees or feet up until your hips roll forward and your lower back rounds. Pause for a second. Breathe in as you lower your legs slowly until they hang straight again, without swinging.","tips":"You should feel this deep in your lower stomach, not mostly in the front of your hips. Think about curling your hips up toward your chest, not just lifting your legs. Lower your legs slowly, taking two to three seconds. The most common mistake is swinging. Fix it by pausing at the bottom of each rep until your body is still. Another mistake is only lifting your legs to hip height, which works the hip muscles more than the abs. Use straps if your grip gives out first. Get down from the bar carefully."},"cable_crunch":{"how":"Set a cable pulley up high and clip on a rope. Kneel facing the machine, about a step away. Hold the rope ends beside your head. Sit your hips back a little so they stay above your knees. Breathe out hard as you round your spine and bring your elbows down toward your knees. Keep your hips still the whole time. Squeeze your stomach at the bottom for one second. Breathe in as you slowly uncurl and let the cable pull you back up to the start.","tips":"You should feel a strong squeeze in your stomach, from just under your chest down to your belly button. Think about bringing your ribs toward your hips. Keep your hands locked by your head so your arms do not pull the weight. The most common mistake is rocking your hips back and forth, which turns it into a hip move. Fix it by keeping your hips frozen in place. Another mistake is going too heavy and pulling with your arms. Pick a weight you can control. Put a mat under your knees for comfort."},"bb_bench":{"how":"Lie on a flat bench with your eyes under the bar. Plant your feet flat on the floor. Grab the bar a bit wider than shoulder width. Pinch your shoulder blades together and down, and keep a small arch in your upper back. Lift the bar off the rack and hold it over your shoulders with straight arms. Breathe in and lower the bar slowly until it touches your mid chest. Keep your elbows angled slightly in toward your body. Breathe out as you press the bar back up to straight arms.","tips":"You should feel this in your chest, with help from the front of your shoulders and your triceps. Push your feet into the floor to stay tight. Keep your shoulder blades pinched the whole set. Press the bar up and slightly back over your shoulders. A common mistake is flaring your elbows straight out to the sides, which can hurt your shoulders. Tuck them in a little. Another is bouncing the bar off your chest, so touch softly. Always use a spotter or set the safety bars just under chest height."},"inc_bb_bench":{"how":"Set the bench at about 30 degrees. Lie back with your eyes under the bar and plant your feet flat on the floor. Grab the bar a bit wider than shoulder width. Pinch your shoulder blades back and down. Lift the bar off the rack and hold it over your upper chest with straight arms. Breathe in and lower the bar slowly until it touches just under your collarbone. Keep your forearms straight up and down. Breathe out as you press the bar back up to straight arms.","tips":"You should feel this in your upper chest, near your collarbone, with some front shoulder and triceps. Keep the bench low, about 30 degrees, since a steeper bench turns it into a shoulder press. Keep your shoulder blades pinched and your chest up. The most common mistake is lowering the bar too low on your chest. Fix it by aiming just under the collarbone. Another mistake is lifting your hips off the bench to push more weight. Keep your glutes down. Use a spotter or safety bars on every heavy set."},"mach_chest_press":{"how":"Set the seat so the handles line up with your mid chest. Sit with your back flat on the pad and your feet flat on the floor. Grab the handles with the grip the machine gives you. Pinch your shoulder blades back. Breathe out as you push the handles forward until your arms are almost straight. Do not lock your elbows hard. Breathe in as you let the handles come all the way back slowly, until you feel a full stretch across your chest. Then press again.","tips":"You should feel your chest working, especially the stretch at the back of each rep. Keep your back and head on the pad the whole time. Think about squeezing your arms together as you push. Let the handles come all the way back for a full stretch, but stay in control. A common mistake is cutting the reps short. Another is letting your shoulders roll forward at the front. Keep them pinned back. Set the seat height right before your first set, since a bad height can strain your shoulders."},"cable_fly_mid":{"how":"Set both cable pulleys at shoulder height and attach single handles. Grab one handle in each hand and take a step forward so the cables pull your arms back. Stand with one foot in front of the other for balance. Keep a soft bend in your elbows. Breathe out as you bring your hands together in front of your chest in a wide hugging arc. Squeeze where your hands meet for one second. Breathe in as you open your arms slowly until you feel a stretch across your chest.","tips":"You should feel your chest squeezing as your hands come together and stretching as they open. Picture hugging a big tree. Keep the bend in your elbows the same the whole rep, so your arms move like one piece. Squeeze hard where your hands meet. A common mistake is bending and straightening your elbows, which turns it into a press. Another is going so heavy that your shoulders roll forward. Use a weight you can hold for a pause. Do not let the cables yank your arms back too far."},"cable_fly_high":{"how":"Set both cable pulleys up high and attach single handles. Grab one in each hand and step forward so your arms are pulled up and back. Stand with one foot in front of the other and lean forward a little. Keep a soft bend in your elbows. Breathe out as you sweep your hands down and together in a wide arc. Finish with your hands in front of your belly button. Squeeze for one second. Breathe in as you let your arms rise back up slowly until you feel a stretch.","tips":"You should feel this in the lower part of your chest. Think about pulling your hands down and in, toward your belly button. Keep the bend in your elbows the same from start to finish. Keep your chest up and proud. A common mistake is letting your shoulders round forward, which takes the work off your chest. Another is using your body weight to pull the cables down. Stand steady and use a weight you can control. Do not let the cables pull your arms too far back at the top."},"landmine_press":{"how":"Put one end of a barbell in a landmine holder or a corner. Stand facing the other end in a split stance, feet about hip width apart. Hold the bar end in one hand at the front of your chest, with your elbow tucked in. Brace your stomach. Breathe out as you press the bar up and across toward the middle of your body, until your arm is almost straight. Breathe in as you lower it back to your chest slowly. Do all your reps on one arm, then switch.","tips":"You should feel this in your upper chest and the front of your shoulder. Press up and across, so your hand ends near the middle of your body. Reach a little at the top to squeeze your chest. Keep your body still and your stomach braced. A common mistake is twisting your hips to move the bar. Fix it by squeezing your glutes and staying square. Another is pressing straight up instead of across, which works your shoulder more. Make sure the bar end is locked in place so it cannot slide."},"tbar_row":{"how":"Load the T-bar or a landmine bar and stand over it with your feet about shoulder width apart. Hinge at your hips with a slight bend in your knees until your chest leans forward. Grab the handle with both hands. Keep your chest up and your back flat. Let your arms hang straight. Breathe out as you pull the handle up to your stomach, squeezing your shoulder blades together. Pause for a second. Breathe in as you lower the weight slowly until your arms are straight again.","tips":"You should feel this in the middle of your back, between your shoulder blades, and in your lats. Think about pulling with your elbows, not your hands. Squeeze your shoulder blades together at the top. Keep your chest up so your back stays flat. A common mistake is standing up more and more as you pull, which turns it into a shrug. Stay in the same hinge. Another is rounding your lower back. Use less weight and keep a flat back. Stop if you feel any pain in your lower back."},"bb_row":{"how":"Stand with your feet about hip width apart and the bar over your mid foot. Grab it with an overhand grip, a bit wider than shoulder width. Hinge at your hips with soft knees until your body leans forward to about 45 degrees. Keep your back flat and let the bar hang at arm's length. Brace your stomach. Breathe out as you pull the bar to your belly button, driving your elbows back. Pause for a second. Breathe in as you lower the bar slowly until your arms are straight.","tips":"You should feel this across your upper back and lats, with some work in your biceps. Lead with your elbows and squeeze your shoulder blades at the top. Keep your body angle the same on every rep. The most common mistake is jerking the bar up with your hips and back. Fix it by lowering the weight and using a smooth pull. Another is rounding your back. Keep your chest up and your stomach tight. If your lower back gets tired before your upper back, rest or switch to a supported row."},"seal_row":{"how":"Set a flat bench up high on blocks, or use a seal row bench. Put a barbell under it. Lie face down on the bench with your chin just past the end. Reach down and grab the bar with an overhand grip, a bit wider than shoulder width. Let your arms hang straight. Breathe out as you pull the bar up toward the bench, driving your elbows back. Squeeze your shoulder blades together at the top. Breathe in as you lower the bar slowly until your arms are straight again.","tips":"You should feel this in your upper back, between your shoulder blades, and in your rear shoulders. Since your chest is on the bench, all the work goes into your back. Keep your chest pressed into the pad the whole time. Think about pulling your elbows up to the ceiling. A common mistake is lifting your chest off the bench to get the bar higher. Fix it by using less weight. Another is cutting the reps short at the bottom. Let your arms go fully straight. Get on and off the high bench carefully."},"meadows_row":{"how":"Put one end of a barbell in a landmine holder or a corner and load the other end. Stand side on to the bar in a split stance, with your front foot near the plates. Hinge forward and rest your free forearm on your front knee. Grab the fat end of the bar with an overhand grip. Keep your back flat. Breathe out as you pull your elbow high and back, past your body. Breathe in as you lower the bar slowly until your arm is straight. Finish one arm, then switch.","tips":"You should feel this in your lats and upper back on the side that is pulling. Let the weight stretch your back at the bottom of each rep. Drive your elbow up and back, toward the ceiling. Keep your hips and shoulders square to the floor. A common mistake is twisting your body to swing the bar up. Fix it by bracing on your knee and using less weight. Another is gripping hard with a bent wrist. Use straps if your grip fails. Keep your back flat to protect it."},"mach_row":{"how":"Set the seat so the handles are at about chest height when your arms are straight. Sit down and press your chest firmly against the pad. Plant your feet. Grab the handles and let your arms reach out fully. Breathe out as you pull your elbows back, squeezing your shoulder blades together. Hold the squeeze for one second. Breathe in as you let the handles go forward slowly, until your arms are straight and you feel a stretch across your back.","tips":"You should feel this in the middle of your back and your lats. Keep your chest on the pad the whole time. Think about pulling with your elbows and squeezing your shoulder blades. Go slow on the way out, about two to three seconds. A common mistake is leaning back off the pad to move more weight. Fix it by lowering the weight. Another is shrugging your shoulders up to your ears. Keep your neck long and your shoulders down. Adjust the seat and chest pad before your first set so you fit the machine."},"wide_cable_row":{"how":"Clip a wide straight bar to a seated cable row. Sit down and put your feet on the footplate with your knees slightly bent. Grab the bar with an overhand grip, hands wider than your shoulders. Sit tall with your chest up and your arms straight. Breathe out as you pull the bar to the bottom of your chest, keeping your elbows out wide. Squeeze your shoulder blades together for one second. Breathe in as you let the bar go forward slowly until your arms are straight again.","tips":"You should feel this across your upper back and in the back of your shoulders. Keep your elbows out to the sides, about level with your chest. Think about pulling your elbows back and apart. Sit tall and keep your body still. A common mistake is rocking your body back and forth to move the weight. Fix it by locking your upper body in place. Another is pulling the bar to your belly, which works your lats more. Aim for the bottom of your chest. Keep your lower back flat, not rounded."},"sa_pulldown":{"how":"Clip a single handle to a high cable. Sit at the pulldown seat with the knee pad snug on your legs, or kneel facing the cable. Grab the handle with one hand and let your arm reach up fully, so you feel a big stretch along your side. Breathe out as you pull your elbow down toward your hip. Keep your chest up. Squeeze for one second at the bottom. Breathe in as you let the handle rise slowly until your arm is straight. Finish one side, then switch.","tips":"You should feel this along the side of your back, from your armpit down toward your waist. Think about pulling your elbow down to your back pocket. Let your shoulder rise at the top to get a big stretch. Keep your chest up and your body still. A common mistake is leaning to the side to pull the weight. Fix it by sitting tall and using less weight. Another is pulling with your biceps. Hold the handle loosely, like a hook. Control the weight on the way up."},"deadlift":{"how":"Stand with your feet about hip width apart and the bar over your mid foot. Hinge at your hips and bend your knees to grab the bar just outside your legs. Drop your hips until your shins touch the bar. Flatten your back and lift your chest. Take a big breath into your stomach and brace hard. Push the floor away with your legs and stand up tall, keeping the bar close. Breathe out at the top. Then push your hips back and lower the bar along your legs to the floor.","tips":"You should feel this in your glutes, hamstrings and the muscles along your spine. Keep the bar touching or close to your legs the whole way. Think about pushing the floor away, not pulling with your back. Squeeze your glutes at the top. The biggest mistake is rounding your lower back. Fix it by bracing harder and lowering the weight. Another is leaning back at the top, so just stand up straight. Start light and build up over many weeks. Stop if you feel sharp pain."},"bb_shrug":{"how":"Set a barbell in a rack at about thigh height. Stand close and grab it with an overhand grip, just outside your thighs. Lift it out and stand tall with your arms straight and your feet about hip width apart. Breathe out as you shrug your shoulders straight up toward your ears. Hold at the top for one second. Breathe in as you lower your shoulders slowly until you feel a stretch in your neck and upper back. Keep your arms straight the whole time.","tips":"You should feel this in your traps, the muscles between your neck and shoulders. Think about lifting your shoulders straight up to your ears. Hold the squeeze for a full second at the top. Keep your arms long, like ropes. A common mistake is rolling your shoulders in a circle, which adds risk and no benefit. Just go up and down. Another is bending your elbows to help lift. Keep them straight. Use straps if your grip fails first. Keep your chin level, not pushed forward."},"mach_shoulder_press":{"how":"Set the seat so the handles sit just under your shoulder height. Sit with your back flat on the pad and your feet flat on the floor. Grab the handles with your palms facing forward or facing in. Brace your stomach. Breathe out as you press the handles up until your arms are almost straight. Do not lock your elbows hard. Breathe in as you lower the handles slowly back to just under shoulder height. Keep your back on the pad the whole time.","tips":"You should feel this mainly in the front and sides of your shoulders, with some triceps. Press straight up and keep your wrists over your elbows. Lower slowly, taking about two to three seconds. Keep your head and back against the pad. A common mistake is arching your lower back off the pad to push more weight. Fix it by bracing your stomach and lowering the weight. Another is cutting the reps short. Bring the handles all the way down to shoulder height. Set the seat height right to protect your shoulders."},"arnold_press":{"how":"Sit on a bench with the back set upright. Hold a dumbbell in each hand at shoulder height, with your palms facing you and your elbows in front. Plant your feet flat on the floor. Brace your stomach. Breathe out as you press the dumbbells up, turning your palms out to face forward as you go. Finish with your arms almost straight over your head. Breathe in as you lower the dumbbells slowly, turning your palms back to face you at the bottom.","tips":"You should feel this all around your shoulders, front and sides, with some triceps. Make the turn smooth and do it during the press, not before or after. Press up in a straight line over your shoulders. Keep your back against the bench. A common mistake is turning your palms first and then pressing, which turns it into a normal press. Another is arching your lower back. Brace your stomach and use lighter dumbbells. Lower the dumbbells under control, and do not drop them at the end of the set."},"landmine_ohp":{"how":"Put one end of a barbell in a landmine holder or a corner. Kneel on one knee facing the bar. If you press with your right arm, put your right knee down. Hold the bar end in one hand at your shoulder. Squeeze your glutes and brace your stomach. Breathe out as you press the bar up and forward until your arm is straight. Breathe in as you lower it back to your shoulder slowly. Do all your reps on one arm, then switch sides and knees.","tips":"You should feel this in the front of your shoulder and your upper chest, with your core keeping you steady. The angled path is easy on your shoulders. Press up and forward, reaching at the top. Keep your body tall and still. A common mistake is leaning back to push the bar. Fix it by squeezing the glute on your down knee. Another is letting your elbow flare out wide. Keep it a little in front of your body. Put a pad under your knee and make sure the bar end cannot slide."},"mach_lat_raise":{"how":"Set the seat so your shoulders line up with the machine's pivot point. Sit down with your chest against the pad if it has one. Put the pads on the outside of your upper arms, just above your elbows. Grab the handles lightly. Breathe out as you lift your elbows out to the sides until your arms are level with your shoulders. Pause for a second. Breathe in as you lower your arms slowly, taking two to three seconds, until the weight almost touches the stack.","tips":"You should feel this in the side of your shoulders. Think about pushing your elbows out to the walls, not lifting with your hands. Lower the weight slowly, since that is where a lot of the work happens. Keep your shoulders down, away from your ears. A common mistake is shrugging up to move the weight, which works your traps. Fix it by using less weight. Another is lifting too high above your shoulders. Stop at shoulder level. Line the seat up with the pivot so your shoulders move freely."},"db_rear_fly":{"how":"Set a bench to a low incline. Lie face down with your chest on the pad and your feet on the floor. Hold a light dumbbell in each hand with your arms hanging straight down and your palms facing each other. Keep a soft bend in your elbows. Breathe out as you sweep your arms out wide to the sides, until they are about level with your body. Pause for a second. Breathe in as you lower the dumbbells slowly back down until your arms hang straight again.","tips":"You should feel this in the back of your shoulders. Think about pushing the dumbbells out to the walls, not up to the ceiling. Keep the same small bend in your elbows the whole time. Use light weights, since this is a small muscle. A common mistake is squeezing your shoulder blades hard together, which turns it into an upper back move. Keep them still. Another is going too heavy and swinging. Keep your chest on the pad. Lower slowly and do not let the dumbbells crash together."},"upright_row":{"how":"Clip a straight bar to a low cable. Stand facing the machine with your feet about hip width apart. Grab the bar with an overhand grip, hands wider than your shoulders. Stand tall with your arms hanging straight. Breathe out as you pull your elbows up and out to the sides, leading with your elbows. Stop when your elbows reach shoulder height. Pause for a second. Breathe in as you lower the bar slowly until your arms are straight again.","tips":"You should feel this in the side of your shoulders, with some work in your traps. Lead with your elbows and keep them higher than your hands. Use a wide grip, which is kinder on your shoulders. Stand tall and keep your body still. A common mistake is pulling your elbows higher than your shoulders, which can pinch your shoulder joint. Stop at shoulder height. Another is using a narrow grip. Keep your hands wide. If you feel pinching in your shoulder, pull lower or skip it that day."},"ez_curl":{"how":"Grab an EZ bar on the angled parts of the handle, about shoulder width apart, with your palms facing up. Stand tall with your feet about hip width apart and your arms straight. Keep your elbows at your sides. Breathe out as you curl the bar up toward your shoulders, bending only at your elbows. Squeeze your biceps at the top. Breathe in as you lower the bar slowly until your arms are fully straight again. Keep your upper body still on every rep.","tips":"You should feel this in the front of your upper arms. Keep your elbows still at your sides, like they are pinned there. Lower the bar slowly, taking about two to three seconds. Squeeze hard at the top. The bent bar is easier on your wrists than a straight bar. A common mistake is swinging your body to lift the weight. Fix it by standing tall and using less weight. Another is not straightening your arms at the bottom. Go all the way down. Keep your wrists straight, not bent back."},"bayesian_curl":{"how":"Set a cable pulley at the lowest point and clip on a single handle. Grab it with one hand, palm facing forward. Turn away from the machine and step forward until your arm is pulled behind your body. Stand in a split stance. Keep your elbow pointing down and a little behind you. Breathe out as you curl the handle up toward your shoulder, keeping your elbow still. Squeeze at the top. Breathe in as you lower it slowly until your arm is straight and stretched behind you. Finish one arm, then switch.","tips":"You should feel this in the front of your upper arm, with a big stretch at the bottom. Let your arm go fully straight behind you on every rep. Keep your elbow pinned in place, a little behind your body. Squeeze hard at the top. A common mistake is letting your elbow swing forward as you curl, which takes away the stretch. Fix it by using less weight. Another is leaning forward to help. Stand tall and steady. Control the weight on the way down so it does not yank your arm."},"spider_curl":{"how":"Set a bench to about 45 degrees. Lie face down with your chest on the top of the pad and your feet on the floor. Hold a dumbbell in each hand with your arms hanging straight down and your palms facing forward. Breathe out as you curl the dumbbells up toward your shoulders, keeping your upper arms still and pointing at the floor. Squeeze hard at the top. Breathe in as you lower the dumbbells slowly until your arms are fully straight again.","tips":"You should feel a strong squeeze in your biceps, mostly at the top. Your arms hang in front of your body, so you cannot swing. Keep your upper arms still and pointing straight down. Squeeze hard at the top for one second. A common mistake is moving your elbows forward or back to help lift. Fix it by using lighter dumbbells. Another is cutting the reps short at the bottom. Let your arms go fully straight. Keep your chest on the pad and your wrists straight."},"conc_curl":{"how":"Sit on the end of a bench with your feet wide and flat on the floor. Hold one dumbbell with your palm facing up. Rest the back of your upper arm on your inner thigh, just above the knee. Let the arm hang almost straight. Breathe out as you curl the dumbbell up toward your shoulder. Squeeze at the top for a second. Breathe in as you lower it slowly until your arm is nearly straight again. Do all your reps, then switch arms.","tips":"You should feel a strong squeeze in the front of your upper arm, and nothing in your back. Keep your elbow pinned to your thigh the whole time. Turn your little finger up a bit at the top for a harder squeeze. A common mistake is swinging your body or lifting the elbow off the leg. Pick a lighter dumbbell and slow down. Another mistake is cutting the bottom short, so let the arm open up fully. Do not let the weight drop fast and jerk your elbow straight."},"ez_skull":{"how":"Lie flat on a bench with your feet on the floor. Hold the EZ bar on the angled parts with a close grip, palms facing away. Press the bar straight up over your chest. Tip your arms back a little so they point toward your head. Breathe in as you bend only your elbows and lower the bar slowly behind your head. Stop when you feel a deep stretch in the back of your arms. Breathe out and straighten your arms to bring the bar back up.","tips":"You should feel this in the back of your upper arms. Keep your elbows pointing up and close together. Think of moving only at the elbow, like a hinge. A common mistake is letting the elbows flare out wide. Fix it by using a lighter weight and squeezing them in. Another mistake is moving the upper arms forward and back, which turns it into a press. Keep them still. Lower the bar with control every rep, and ask for a spotter or use light weight if you are new to it."},"jm_press":{"how":"Set a flat bench under the Smith machine so the bar lines up over your lower chest. Lie down with your feet flat. Grip the bar with your hands a bit closer than shoulder width. Unrack it and hold it with straight arms. Breathe in as you lower the bar toward your chin, letting your elbows bend and travel forward toward your feet. Stop a few centimetres above your chin and throat. Breathe out and press the bar back up to straight arms.","tips":"You should feel this mostly in the back of your arms, with a little chest. Keep your elbows pointing toward your feet, not out to the sides. Let the bar come down in a slight curve, half press and half skullcrusher. A common mistake is going too heavy too soon, which hurts the elbows. Start light and add weight slowly. Another mistake is letting the elbows flare, so keep them tucked. Always set the Smith safety stops just above your face height before you start."},"cg_bench":{"how":"Lie on a flat bench with your eyes under the bar and your feet flat on the floor. Grip the bar with your hands about shoulder width apart. Pull your shoulder blades back and down. Unrack the bar and hold it over your chest with straight arms. Breathe in as you lower the bar slowly to your lower chest, keeping your elbows close to your sides. Touch lightly, then breathe out and press the bar straight back up until your arms are locked.","tips":"You should feel the back of your arms working hard, plus some chest and front shoulder. Keep your elbows tucked in at about 30 to 45 degrees from your body. Push your feet into the floor and keep your upper back tight. A common mistake is gripping too narrow, which hurts the wrists. Shoulder width is enough. Another mistake is bouncing the bar off your chest, so pause lightly instead. Use a spotter or safety pins when you lift heavy, because this lift can pin you."},"db_oh_ext":{"how":"Sit on a bench with back support, or stand tall. Hold one dumbbell with both hands under the top plate, palms facing up. Press it straight up over your head. Keep your upper arms close to your ears. Breathe in as you bend your elbows and lower the dumbbell slowly behind your head. Go as low as you can for a full stretch. Breathe out and straighten your arms to push the dumbbell back up, stopping just before your elbows lock hard.","tips":"You should feel a big stretch and then a squeeze in the back of your upper arms. Keep your elbows pointing up at the ceiling and close together. Keep your ribs down so your lower back does not arch. A common mistake is letting the elbows drift out wide, so think of squeezing them in. Another mistake is only going half way down. The deep stretch is the best part, so use a weight you can control there. Hold the dumbbell firmly so it can never slip near your head."},"cable_kickback":{"how":"Set a single pulley at about knee height or lower. Hold the cable end or handle in one hand. Step back and lean forward from your hips, with a flat back and soft knees. Lift your upper arm until it is in line with your body, close to your side. Start with your elbow bent. Breathe out as you straighten your arm fully behind you. Squeeze for a second. Breathe in as you bend the elbow slowly back. Finish your reps, then switch arms.","tips":"You should feel this in the back of your upper arm, mostly at the top of each rep. Keep your upper arm totally still, only your forearm moves. Lock the arm all the way straight and squeeze hard. A common mistake is swinging the whole arm to move the weight. Lower the weight until only the elbow moves. Another mistake is rounding your back, so keep your chest proud and use your free hand for support. Stand steady so the cable cannot pull you off balance."},"rev_wrist_curl":{"how":"Sit on a bench and hold a light dumbbell in each hand with your palms facing down. Rest your forearms on your thighs so your wrists hang just past your knees. Let the backs of your hands drop down toward the floor. Breathe out as you lift the backs of your hands up as high as you can, moving only at the wrist. Hold for a second at the top. Breathe in and lower them slowly back down.","tips":"You should feel a burn on the top of your forearms. Keep your forearms flat and still on your thighs. Move slowly, the range is small. A common mistake is using too much weight and lifting with the elbows or shoulders. Go light, this muscle is small. Another mistake is rushing, so count two seconds down every rep. Grip the dumbbell firmly but do not squeeze so hard your fingers ache. Stop if you feel sharp pain in the wrist, not just a burn."},"hack_squat":{"how":"Step into the hack squat machine with your back and shoulders flat against the pads. Place your feet low on the platform, about shoulder width apart, toes turned out a little. Stand up and release the safety handles. Breathe in and bend your knees, sitting down slowly. Let your knees travel forward over your toes. Go as deep as you can while your back stays on the pad. Breathe out and push through your whole foot to stand back up, without locking your knees hard.","tips":"You should feel this mostly in the front of your thighs. Keep your back and hips pressed into the pad the whole time. Push the floor away through your whole foot, not just your toes. A common mistake is cutting the depth short, so lower the weight and go deeper. Another mistake is letting your knees cave in, so push them out in line with your toes. Do not bounce at the bottom. Always lock the safety handles back in place when you finish your set."},"pendulum_squat":{"how":"Step into the pendulum squat machine and place your shoulders under the pads with your back against the back pad. Put your feet in the middle of the platform, about hip width apart. Stand up and release the safety. Breathe in and lower yourself slowly by bending your knees. Take about two or three seconds to go down. Go as deep as you can with your heels still flat. Breathe out and push through your whole foot to stand back up.","tips":"You should feel a deep stretch and a hard push in the front of your thighs. Go down slow and in control, then drive up strong. Keep your heels flat and push through the middle of your foot. A common mistake is going too heavy and only doing half reps. Lower the weight so you can hit full depth. Another mistake is letting your hips lift off the pad, so keep them pressed back. Do not lock your knees hard at the top, and put the safety back on after your set."},"front_squat":{"how":"Set the bar in a rack at about chest height. Step under it and rest it on the front of your shoulders, close to your neck. Hold it with your fingertips just outside your shoulders and lift your elbows high. Unrack it and step back. Stand with feet about shoulder width apart. Breathe in and brace your stomach. Sit down between your knees, keeping your chest up. Go as deep as you can while staying upright. Breathe out and stand back up.","tips":"You should feel this in the front of your thighs and in your upper back and core. Keep your elbows high the whole time, this stops the bar rolling forward. Stay tall, like your back is against a wall. A common mistake is the elbows dropping, which tips you forward. Push them up as you stand. Another mistake is the knees caving in, so push them out over your toes. Squat inside a rack with safety bars set just below your lowest point, so you can drop the bar safely."},"goblet_squat":{"how":"Hold one dumbbell upright at your chest, with both hands cupping the top end. Keep your elbows pointing down. Stand with your feet a bit wider than shoulder width, toes turned out a little. Breathe in and brace your stomach. Sit down slowly between your knees, keeping your chest up. Go as deep as you can with your heels flat, until your elbows come near your knees. Breathe out and push through your whole foot to stand back up.","tips":"You should feel this in your front thighs and glutes. Keep the dumbbell close to your chest so you stay upright. Push your knees out so they follow your toes. A common mistake is leaning forward and letting the dumbbell drift away from the body. Hug it in tighter. Another mistake is lifting your heels, so keep them flat and do not go deeper than your ankles allow. Move slowly at the bottom. Do not round your lower back at the deepest point."},"seated_leg_curl":{"how":"Sit in the seated leg curl machine. Line up your knees with the machine's pivot point. Put the lower pad on the back of your legs just above your heels. Lower the thigh pad so it holds your legs down firmly. Hold the handles. Lean your chest forward a little. Breathe out as you curl your heels down and back under the seat as far as you can. Squeeze for a second. Breathe in as you let your legs come back up slowly to almost straight.","tips":"You should feel this in the back of your thighs. Leaning forward a little stretches the hamstrings more and makes them work harder. Squeeze hard when your heels are tucked under you. A common mistake is letting the weight snap back up fast. Take two to three seconds on the way back. Another mistake is lifting your hips off the seat, so keep the thigh pad tight. Set the pads right before your first rep, so your knees line up with the pivot and do not get strained."},"lying_leg_curl":{"how":"Lie face down on the lying leg curl machine. Line up your knees just past the edge of the bench. Put the pad on the back of your legs just above your heels. Hold the handles. Press your hips flat into the pad. Breathe out as you curl your heels up toward your bottom as far as you can. Squeeze at the top for a second. Breathe in as you lower your legs slowly until they are almost straight.","tips":"You should feel the back of your thighs working, with a hard squeeze at the top. Keep your hips pressed into the pad the whole time. Point your toes up toward your shins to help the hamstrings work. A common mistake is lifting your hips to swing the weight up. Lower the weight so your hips stay down. Another mistake is dropping the weight fast, so control it on the way down. Line your knees up with the pivot so the movement feels smooth and safe."},"nordic_curl":{"how":"Kneel on a soft mat or pad. Have a partner hold your ankles down, or hook them under a fixed bar or bench. Keep your body straight from your knees to your head, with your hips pushed forward. Cross your arms or hold your hands up in front of your chest. Breathe in and slowly lean forward, lowering your body toward the floor as slowly as you can. When you cannot hold it, catch yourself with your hands. Push off lightly and pull yourself back up.","tips":"You should feel a very strong pull in the back of your thighs. This is hard, so few reps are normal. Keep your hips straight, do not bend at the waist. Fight the fall for as long as you can. A common mistake is bending at the hips to make it easier. Squeeze your glutes to stay straight. Another mistake is dropping fast at the end, so keep your hands ready. Start with only a few reps, this exercise can leave you very sore for days."},"db_rdl":{"how":"Stand with your feet about hip width apart and a dumbbell in each hand in front of your thighs. Bend your knees a little and keep them that way. Breathe in and push your hips back. Let the dumbbells slide down close to your legs. Keep your back flat and your chest proud. Lower until you feel a big stretch in the back of your legs, usually around mid-shin. Breathe out and push your hips forward to stand back up tall.","tips":"You should feel a deep stretch in the back of your thighs and then your glutes working as you stand. Think of pushing your hips back to touch a wall behind you. Keep the dumbbells touching or close to your legs. A common mistake is rounding your back to reach lower. Only go as low as your back stays flat. Another mistake is bending the knees too much and turning it into a squat. Keep a slight bend only. Keep your neck in line with your back."},"bb_hip_thrust":{"how":"Sit on the floor with your upper back against the side of a bench. Roll a padded barbell over your legs until it sits on your hips. Plant your feet flat, about shoulder width apart. Hold the bar with both hands. Breathe in, then breathe out as you drive through your heels and lift your hips up. Stop when your body is flat like a table from knees to shoulders. Squeeze your glutes hard for a second. Lower your hips slowly back down.","tips":"You should feel this mostly in your glutes. Tuck your chin and look forward, not up at the ceiling. Push through your heels and squeeze hard at the top. A common mistake is arching the lower back at the top. Tuck your ribs down and stop when your hips are level. Another mistake is feet too close or too far. At the top, your shins should be straight up and down. Always use a thick pad on the bar so it does not dig into your hip bones."},"glute_kickback":{"how":"Put an ankle cuff on one ankle and clip it to a low pulley. Face the machine and hold the frame for support. Lean forward a little from your hips with a slight bend in your standing knee. Breathe out as you kick the cuffed leg back and up, keeping it fairly straight. Squeeze your glute hard at the top. Breathe in as you bring the leg slowly back forward. Do all your reps, then switch legs.","tips":"You should feel a squeeze in the glute of the leg that moves. Keep your hips square to the machine, do not twist open. Move from the hip, not the lower back. A common mistake is arching your back to kick higher. Kick only as high as your back stays flat. Another mistake is swinging the leg fast. Slow down and pause at the top. Hold the machine firmly and keep your standing knee soft so you stay balanced."},"cable_abduction":{"how":"Put an ankle cuff on your outside ankle and clip it to a low pulley. Stand side on to the machine, with the cuffed leg furthest from it. Hold the frame with your near hand. Stand tall with a slight bend in your standing knee. Breathe out as you lift the cuffed leg out to the side, away from the machine. Keep your toes pointing forward. Pause at the top. Breathe in and bring the leg slowly back. Finish your reps, then switch sides.","tips":"You should feel this on the outer side of your hip and upper glute. Keep your body upright and lead with your heel. Move slowly and pause at the top. A common mistake is leaning your body away to lift the leg higher. Stay tall and lift only as far as you can without leaning. Another mistake is turning your toes up, which uses the wrong muscle. Keep them pointing forward. Hold on to the machine firmly so you do not lose your balance."},"adductor":{"how":"Sit in the hip adductor machine with your back flat against the pad. Place your legs on the outside of the pads so the pads press on your inner knees or thighs. Set the start so your legs are spread wide, with a gentle stretch. Hold the handles. Breathe out as you squeeze your legs together until the pads meet. Hold for a second. Breathe in as you let your legs open back out slowly.","tips":"You should feel this along your inner thighs. Squeeze the pads together firmly and pause. Control the weight as your legs open. A common mistake is letting the weight snap your legs open fast. Take two to three seconds on the way out. Another mistake is setting the start too wide, which can strain the groin. Start with a smaller stretch and widen it over time. Keep your back against the pad and your hips still the whole time."},"copenhagen":{"how":"Lie on your side next to a flat bench. Rest your top leg on the bench, with the inside of your knee or foot on it. Prop yourself up on your bottom forearm, elbow under your shoulder. Your bottom leg can hang under the bench or rest on the floor. Breathe out and lift your hips up until your body is in a straight line. Hold this position, breathing slowly and steadily. Lower down with control, then switch sides.","tips":"You should feel this along the inner thigh of your top leg and in the side of your stomach. Keep your hips high and your body straight like a plank. Push down into the bench with your top leg. A common mistake is letting the hips sag toward the floor. Squeeze up and hold a shorter time if needed. Another mistake is holding your breath, so breathe slowly. Start with your knee on the bench, which is easier, before you move to your foot."},"calf_leg_press":{"how":"Sit in the leg press machine with your back flat against the pad. Place only the balls of your feet on the bottom edge of the plate, about hip width apart. Press the plate up until your legs are straight but not locked hard. Release the safety. Breathe in and let your heels drop back toward you for a full stretch in your calves. Breathe out and push through the balls of your feet to point your toes as far as you can. Pause at the top.","tips":"You should feel this in your calves, with a deep stretch at the bottom. Pause at the top for a second and squeeze. Go slow, calves love a full range. A common mistake is bouncing quick, short reps. Slow down and use the whole range. Another mistake is bending your knees to help, so keep the legs straight. Keep your feet firmly on the plate so they cannot slip off. Put the safety back on before you take your feet off the plate."},"smith_calf":{"how":"Put a weight plate on the floor under the Smith bar. Set the bar at shoulder height. Step under it and rest it on your upper back. Place the balls of your feet on the edge of the plate, heels hanging off. Stand tall and unrack the bar. Breathe in and lower your heels as far as you can for a deep stretch. Breathe out and rise up onto your toes as high as you can. Hold for one second at the top, then lower slowly.","tips":"You should feel a deep stretch at the bottom and a strong squeeze in your calves at the top. Keep your legs straight and your body tall. Hold the top for a full second every rep. A common mistake is going quick and short. Use the full range from deep stretch to high toes. Another mistake is letting your feet slide on the plate, so use a plate with a solid edge and check your footing. Set the Smith safety stops just below your lowest point."},"ab_wheel":{"how":"Kneel on a soft mat with the ab wheel on the floor in front of your knees. Hold the handles with both hands, arms straight. Tuck your ribs down and squeeze your stomach, so your back is flat. Breathe in and slowly roll the wheel forward, letting your body stretch out. Go only as far as you can keep your back flat. Breathe out and pull the wheel back toward your knees using your stomach.","tips":"You should feel your whole stomach working hard, like a moving plank. Keep your ribs tucked and your bottom squeezed. Roll out slowly and pull back with control. A common mistake is letting the lower back sag and arch. Only roll as far as you can keep it flat, even if that is short. Another mistake is pushing your hips back first on the way in. Keep the body moving as one. If your lower back hurts, shorten the range and build up slowly."},"pallof":{"how":"Set a cable handle at about chest height. Stand side on to the machine and step out until the cable is tight. Hold the handle with both hands at the middle of your chest. Stand tall with your feet about shoulder width apart and knees soft. Brace your stomach. Breathe out as you press the handle straight out in front of you. Hold for a second without letting it turn you. Breathe in as you bring it back to your chest. Finish your reps, then face the other way.","tips":"You should feel your stomach and the sides of your waist working to stop you twisting. Keep your hips and shoulders facing forward the whole time. Press the handle straight out from the middle of your chest. A common mistake is letting the cable pull you around. Step closer to the machine or use less weight. Another mistake is leaning away from the cable, so stand tall. Move slowly. Keep a solid grip so the handle cannot snap back toward you."},"woodchop":{"how":"Set a cable handle at the top of the machine. Stand side on, a big step away, with your feet a bit wider than shoulder width. Hold the handle with both hands above your shoulder nearest the machine. Brace your stomach. Breathe out as you pull the handle down and across your body toward your opposite hip. Turn your hips and pivot your back foot as you go. Breathe in and let the handle return slowly up. Finish your reps, then switch sides.","tips":"You should feel this in the sides of your waist and your stomach. Turn from your hips and let your back foot pivot. Keep your arms fairly straight, they just guide the handle. A common mistake is pulling with your arms only. Think of turning your chest and hips together. Another mistake is twisting only at the lower back, so let the hips and feet turn too. Move with control both ways. Start light, because fast twisting with heavy weight can strain your back."},"neck_ext":{"how":"Lie face down on a flat bench with your head and neck past the end. Place a folded towel on the back of your head and put a light plate on top of it. Hold the plate in place with both hands. Let your chin drop slowly toward your chest. Breathe out as you lift your head up, looking forward. Stop when your head is in line with your body, or just a little above. Breathe in and lower your head slowly back down.","tips":"You should feel this in the back of your neck and upper back. Use a very light plate, the neck is easy to strain. Move slowly with a small, smooth range. A common mistake is going too heavy or jerking the head up. Drop the weight and slow down. Another mistake is tilting the head far back at the top, so stop when it is level with your body. Hold the plate firmly. Stop right away if you feel sharp pain, tingling or dizziness."}};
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
const iwHero = id => FOCUS[id] ? "pictures/exercises/" + id + ".webp" : exThumbSrc(id);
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
function iwAst(s, i, R) {
const h = brainHist(s.items[i].ex, s.id), last = h[h.length - 1]; if (!last) return null;   // 15.35: real workouts only, like the brain
for (let k = 0; k < R.rows.length; k++) {
const r = R.rows[k], p = last.sets[k]; if (!p || R.logged[k]) continue;
if (r.kg != null && p.kg != null && r.kg > p.kg) return { k, f: "kg", why: "More weight than last time (" + fmtKg(p.kg) + " kg). This is the one that matters." };
if (r.reps != null && r.reps > p.reps && (r.kg == null || r.kg >= (p.kg || 0))) return { k, f: "reps", why: "Beat last time: " + p.reps + " reps" + (p.kg ? " at " + fmtKg(p.kg) + " kg" : "") + ". This is the one that matters." };
}
return null;
}
const IWDROPAUTO = {};
function iwAutoDrop(s, i, R) {
const k = R.rows.length - 1, key = s.id + ":" + i + ":" + k; if (k < 0 || IWDROPAUTO[key]) return; IWDROPAUTO[key] = 1;
if (!brainDropPlan(s).includes(i) || IWDROP[key] || iwDropsLogged(s, i, k).length) return;
const r = R.rows[k], st = ex => ex.step || 2.5, kg = R.logged[k] ? R.logged[k].kg : r.kg; if (!kg) return;
IWDROP[key] = [{ kg: Math.max(st(R.ex), Math.round(kg * 0.8 / st(R.ex)) * st(R.ex)), reps: r.lo, auto: 1 }];
}
function vExPage(s, i, kind) {
kind = kind || iwKind(s, i);
const it = s.items[i], R = rowsFor(s, i); if (!R) return "";
if (typeof brainDropPlan === "function") iwAutoDrop(s, i, R);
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
if (it.tip) h += '<div class="iw-tip" style="margin:10px 16px 0;padding:10px 12px;border-radius:12px;background:#1C1C1E;font-size:14px;line-height:1.35">' + esc(it.tip) + "</div>";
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
const dl = iwDropsLogged(s, i, k), pl = IWDROP[dk] || [];
dl.concat(pl.map(x => Object.assign({ plan: 1 }, x))).forEach((x, d) => {
const done = !x.plan, on = !done && st && d === dl.length, key = "dr:" + dk + ":" + (d - dl.length);
const kv = done ? fmtKg(x.kg) : (GV[key + ":kg"] != null && GV[key + ":kg"] !== "" ? GV[key + ":kg"] : fmtKg(x.kg)), rv = done ? x.reps : (GV[key + ":r"] != null && GV[key + ":r"] !== "" ? GV[key + ":r"] : x.reps);
h += '<div class="iw-row drop' + (done ? " iwd" : "") + (on ? " cur" : "") + '" data-i="' + i + '" data-k="' + k + '"><span class="lk"></span><span class="dk"></span>'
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
ACT.iwSkip = () => { const s = activeSession(); if (!s) return; closeSheet(); if (REST) stopRest(); iwFlip(1); };
(() => { let last = 0; document.addEventListener("scroll", e => { const p = e.target; if (!p || p.id !== "page" || !PAGE || PAGE.kind !== "log") return;
const y = p.scrollTop, end = p.scrollHeight - p.clientHeight - y < 6;
if (end || y < 30 || y < last - 6) document.body.classList.remove("iwhide"); else if (y > last + 6) document.body.classList.add("iwhide");
last = y; }, true); })();
ACT.iwPg = el => { IWPG = +el.dataset.pg; const p = $("#iwpages"); if (p) p.scrollTo({ left: p.clientWidth * IWPG, behavior: "smooth" }); $$("#iwdots [data-pg]").forEach(b => b.classList.toggle("on", +b.dataset.pg === IWPG)); };
ACT.iwWhy = el => { haptic(); toast(el.dataset.w); };
function iwResume(s) { const P = pauseOf(s); if (!P.at) return; P.total = (P.total || 0) + Date.now() - P.at; P.at = null; try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {} }
function iwAddDrop(s, i, k) {
const it = s.items[i], R = rowsFor(s, i), ex = R.ex, key = s.id + ":" + i + ":" + k, pl = (IWDROP[key] = IWDROP[key] || []), dl = iwDropsLogged(s, i, k);
const st = R.logged[k], D = DRAFT[key] || {}, prev = pl.length ? pl[pl.length - 1] : dl.length ? dl[dl.length - 1] : { kg: st ? st.kg : (numIn(D.kg) != null ? numIn(D.kg) : R.rows[k].kg), reps: st ? st.reps : R.rows[k].reps };
if (!prev.kg) return toast("Type the weight first");
if (pl.length + dl.length >= BRAIN_DROPS_MAX) return;   // 15.35: up to 3 drops after a set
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
addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + dl.length, kg, reps, rir: 0, w: true, note: "drop" });
pl.splice(j, 1); delete GV[key + ":kg"]; delete GV[key + ":r"];
pl.forEach((p, q) => { const a = "dr:" + dk + ":" + (q + j + 1), b = "dr:" + dk + ":" + (q + j); ["kg", "r"].forEach(f => { if (GV[a + ":" + f] != null) { GV[b + ":" + f] = GV[a + ":" + f]; delete GV[a + ":" + f]; } }); });
rebuild(); haptic();
if (!pl.length && setOn("restOn")) startRest(it.rest || R.ex.rest || 90);
renderPage(true);
};
document.addEventListener("click", e => {
if (!PAGE || PAGE.kind !== "log") return;
const row = e.target.closest(".iw-row.tr, .iw-row.drop"); if (!row || e.target.closest(".ck,.ast")) { IWTAP = { k: null, t: 0 }; return; }   // 15.35: double tap a drop set too = one more drop
const key = row.dataset.i + ":" + row.dataset.k, now = Date.now();
if (IWTAP.k === key && now - IWTAP.t < 330) {
e.stopPropagation(); e.preventDefault(); IWTAP = { k: null, t: 0 };
if (KP) kpClose(true); if (GP) gpClose();
iwAddDrop(activeSession(), +row.dataset.i, +row.dataset.k); return;
}
IWTAP = { k: key, t: now };
}, true);
ACT.iwPause = () => {
const s = activeSession(); if (!s) return; const P = pauseOf(s);
if (P.at) return ACT.pauseToggle();
P.at = Date.now(); try { localStorage.setItem(pauseKey(s), JSON.stringify(P)); } catch (_) {}
haptic(); renderPage(true); iwPauseSheet();
};
ACT.iwMenu = () => {
const s = activeSession(); if (!s) return; const i = LOGI, inEx = i >= 0 && i < s.items.length, d = ' data-i="' + i + '"';
const row = (ic, t, a, x, c) => '<button class="iw-mr' + (c ? " " + c : "") + '" data-a="' + a + '"' + (x || "") + ">" + ic + "<b>" + t + "</b></button>";
let h = '<div class="iw-mg">' + row(IWI.list, "All Exercises", "iwList") + row(IWI.plus, "Add Exercise", "addEx")
+ (inEx ? row(IWI.swap, "Swap Exercise", "swapEx", d) + row(IWI.skip, "Skip Exercise", "iwSkip") : "") + row(IWTRUMP, "Trump Card", "iwTrump") + "</div>";
openSheet("", "", '<div class="iw-sheet iw8" style="' + iwVars(s) + '">' + h + "</div>", { ios: true, name: "iwmenu" });
};
const iwVars = s => { const C = IWC[iwKind(s, LOGI)]; return "--d1:" + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2]; };
const IWSET = [["restOn", "Rest Timer", "Counts down after every set", true], ["rirTrack", "Reps in Reserve", "Show the colour badge on each set", true],
["ssScroll", "Superset Auto-Scroll", "Go to the paired exercise after each set", true], ["autoNext", "Auto Next", "Move on when every set is done", true],
["keepAlive", "Keep Screen On", "During a workout", true]];
ACT.iwSetTog = el => { const k = el.dataset.k, cur = setOn(k, el.dataset.def === "1"); addEvent("settings.upserted", { [k]: !cur }); haptic(); if (k === "keepAlive" && cur) wakeOff(); ACT.iwSettings(); };
ACT.iwDropMenu = () => {
const s = activeSession(), i = LOGI, R = rowsFor(s, i); closeSheet(); iwResume(s);
let k = -1; for (let q = R.rows.length - 1; q >= 0; q--) if (R.logged[q]) { k = q; break; }
if (k < 0) k = (iwCur(s, i) || { k: 0 }).k;
iwAddDrop(s, i, k);
};
ACT.iwList = () => {
const s = activeSession(); if (!s) return; const lab = ssLabels(s.items), fixAll = fixDone(s, "f", BACK_FIX.length).every(Boolean);
const row = (i, img, name, sub, on, done) => '<button class="iw-lr' + (on ? " on" : "") + '" data-a="iwGo" data-i="' + i + '">' + img + '<span class="m"><b>' + esc(name) + "</b><span>" + sub + "</span></span>" + (done ? '<span class="okc">' + IWI.check + "</span>" : "") + "</button>";
let h = row(-1, '<span class="iw-lt w">' + iwWarmFig() + "</span>", "Warm-up", IWPH.w.sub, LOGI === -1, iwPhDone(s, "w"));
s.items.forEach((it, i) => { const n = Object.keys(loggedByIdx(s, it.ex)).length; h += row(i, '<img class="iw-lt" alt="" src="' + iwHero(it.ex) + '">', (getEx(it.ex) || {}).n || it.ex, (lab[i] ? lab[i] + " · " : "") + n + " of " + it.n + " sets", LOGI === i, exDone(s, i)); });
h += row(s.items.length, '<span class="iw-lt w">' + IWI.flag + "</span>", "Cool-down", IWPH.c.sub, LOGI === s.items.length, iwPhDone(s, "c"));
openSheet("Exercises", s.name || "", '<div class="iw-sheet">' + h + '<button class="iw-sb" data-a="addEx" style="margin-top:10px">' + IWI.plus + "Add Exercise</button></div>", { ios: true, tall: true, name: "iwlist" });
};
ACT.iwGo = el => { closeSheet(); iwResume(activeSession()); IWPG = 0; ACT.goEx(el); };
function kpShow() {
const cell = $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"] .cellb[data-f="' + (KP.f === "kg" ? "kg" : "reps") + '"]'); if (!cell) return;
const t = $(".nv", cell) || cell, c = kpCtx(), D = DRAFT[kpKey()] || {};
$$(".cellb.act").forEach(x => x.classList.remove("act"));
if (!KP.typed && KP.f !== "p") { t.textContent = kpCur(); cell.classList.add("ph", "act"); return; }
if (KP.f === "kg") { t.textContent = KP.buf; cell.classList.remove("ph"); }
else { const full = KP.f === "reps" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.reps : (D.reps || (c.r.reps != null ? c.r.reps : c.r.lo))), pp = KP.f === "p" ? (KP.typed ? KP.buf : "") : (c.st ? c.st.p : D.p); t.innerHTML = esc(String(full)) + (KP.f === "p" || +pp ? '<em class="pp">+' + esc(String(pp || "")) + "</em>" : ""); cell.classList.remove("ph"); }
cell.classList.add("act");
}
const IWLOAD = (() => { try { return JSON.parse(localStorage.getItem("nitfit:load") || "{}"); } catch (_) { return {}; } })();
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
["click", "touchend"].forEach(t => document.addEventListener(t, () => setTimeout(() => { if (document.body.classList.contains("iwlift") && !$("#sheet").classList.contains("on")) document.body.classList.remove("iwlift"); }, 450)));
function finishNow() {
const s = activeSession(); if (!s) return;
addEvent("session.finished", { sessionId: s.id }); stopRest(); wakeOff(); haptic(); syncNow();
try { localStorage.removeItem(pauseKey(s)); } catch (_) {}
PAGE = null; STACK = []; LOGI = null; TAB = "dashboard"; render(); toast("Workout saved");
}
ACT.finish = () => {
const s = activeSession(); if (!s) return; if (KP) kpClose(); closeSheet(); closeDialog();
finishNow();
};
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
let IWPRE = "";
{ const _v = vLog; vLog = function () { const h = _v.apply(this, arguments); try { iwPreload(activeSession()); } catch (_) {} return h; }; }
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
function iwShiftSet(s, i, k) {
const it = s.items[i], pre = s.id + ":" + i + ":";
for (let q = k; q < it.n + 1; q++) {
const a = pre + q, b = pre + (q + 1);
if (IWDROP[b]) IWDROP[a] = IWDROP[b]; else delete IWDROP[a];
if (PENDRIR[b] !== undefined) PENDRIR[a] = PENDRIR[b]; else delete PENDRIR[a];
Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + a + ":") === 0) delete GV[g]; });
Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + b + ":") === 0) { GV["dr:" + a + ":" + g.slice(("dr:" + b + ":").length)] = GV[g]; delete GV[g]; } });
}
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
{ const _add = ACT.addSet; ACT.addSet = el => {
const s = activeSession(); if (s) { const i = +el.dataset.i, it = s.items[i], key = s.id + ":" + i + ":" + it.n;
delete IWDROP[key]; delete PENDRIR[key]; delete DRAFT[key]; Object.keys(GV).forEach(g => { if (g.indexOf("dr:" + key + ":") === 0) delete GV[g]; });
}
return _add(el); }; }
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
dl.forEach((x, q) => { if (q < d) return; addEvent("entity.deleted", { ref: x.id });
if (q > d) addEvent("set.logged", { sessionId: s.id, exId: it.ex, idx: 100 + k * 10 + q - 1, kg: x.kg, reps: x.reps, rir: x.rir != null ? x.rir : 0, w: true, note: x.note || "drop" }); });
} else {
const j = d - dl.length; if (j < pl.length) pl.splice(j, 1);
for (let q = j; q <= pl.length; q++) { const a = "dr:" + dk + ":" + q, b = "dr:" + dk + ":" + (q + 1); ["kg", "r"].forEach(f => { if (GV[b + ":" + f] != null) GV[a + ":" + f] = GV[b + ":" + f]; else delete GV[a + ":" + f]; }); }
}
rebuild(); haptic(); renderPage(true); toast("Drop set deleted");
};
const IWE = "cubic-bezier(.32,.72,0,1)";
function iwRectOf(el) { if (!el || el.hidden) return null; const r = el.getBoundingClientRect(); return r.width ? r : null; }
function iwMiniBox() { return iwRectOf($("#mini")) || { left: innerWidth / 2 - 140, width: 280, top: innerHeight - 150, height: 56 }; }
const iwReduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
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
{ const _r2 = render; render = function () { const r = _r2.apply(this, arguments); try { iwFold(); } catch (_) {} return r; }; }
function iwSeed(str) { let h = 2166136261; for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }; }
let IWSTR = null;
{ const _ib = iwBind; iwBind = function () { const r = _ib.apply(this, arguments); try { iwScrubBind(); } catch (_) {} return r; }; }
document.addEventListener("keydown", e => { if (e.key === "Escape" && PAGE && PAGE.kind === "log" && !SHEET && !KP && !GP) ACT.minimize(); });
function toast() {}
const IWI2 = {
hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5v4h4"/><path d="M12 7.5V12l3 2"/></svg>',
note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/></svg>',
rest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 3h5"/></svg>',
rec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5v1.5A3.5 3.5 0 0 0 8 11M17 6h2.5v1.5A3.5 3.5 0 0 1 16 11M12 14v3.5M8.5 20.5h7"/></svg>',
back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/><path d="M3 13c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/><path d="M3 18c2.2-2 4.3-2 6.5 0s4.3 2 6.5 0 3.9-1.6 5-.8"/></svg>'
};
const IWPH = {
w: { title: "Warm-up", eyebrow: "Before you lift", sub: "4 moves · about 5 min", pre: "w",
list: { chest: [["Arm circles", "30 sec each way"], ["Band pull-aparts", "15 reps"], ["Scap push-ups", "10 reps"], ["Push-ups", "10 easy reps"]],
back: [["Arm circles", "30 sec each way"], ["Cat-cow", "8 slow reps"], ["Band pull-aparts", "15 reps"], ["Dead hang", "20 sec"]],
legs: [["Bodyweight squats", "15 reps"], ["Leg swings", "10 each side"], ["Hip circles", "10 each way"], ["Walking lunges", "8 each side"]],
chestB: [["Wrist circles", "20 sec each way"], ["Band dislocates", "10 slow reps"], ["Shoulder external rotation", "12 each side"], ["Incline push-ups", "10 easy reps"]],
backB: [["Torso twists", "10 each side"], ["Scap pull-ups", "8 reps"], ["Light face pulls", "15 reps"], ["Light lat pulldown", "12 reps"]],
legsB: [["Ankle rocks", "10 each side"], ["Glute bridges", "12 reps"], ["Cossack squats", "6 each side"], ["World's greatest stretch", "5 each side"]] } },
c: { title: "Cool-down", eyebrow: "After you lift", sub: "4 moves · about 5 min", pre: "c",
list: { chest: [["Doorway chest stretch", "45 sec each side"], ["Overhead triceps stretch", "30 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
back: [["Lat stretch", "45 sec each side"], ["Cross-body shoulder stretch", "30 sec each side"], ["Biceps wall stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
legs: [["Hip flexor stretch", "45 sec each side"], ["Hamstring stretch", "45 sec each side"], ["Quad stretch", "30 sec each side"], ["Child's pose", "45 sec"]],
chestB: [["Wall pec stretch", "45 sec each side"], ["Biceps wall stretch", "30 sec each side"], ["Wrist flexor stretch", "30 sec each side"], ["Overhead triceps stretch", "30 sec each side"]],
backB: [["Puppy pose", "45 sec"], ["Upper back hug", "30 sec"], ["Overhead side bend", "30 sec each side"], ["Neck side stretch", "30 sec each side"]],
legsB: [["Pigeon stretch", "45 sec each side"], ["Adductor side lunge", "30 sec each side"], ["Calf wall stretch", "30 sec each side"], ["Seated glute stretch", "45 sec each side"]] } }
};
const iwPhList = (s, w) => { const k = iwKind(s, w === "w" ? 0 : s.items.length - 1); return (/B$/.test(s.dayKey || "") && IWPH[w].list[k + "B"]) || IWPH[w].list[k] || IWPH[w].list.legs; };
const iwPhDone = (s, w) => { const L = iwPhList(s, w); return fixDone(s, w, L.length).every(Boolean); };
function pickLogi(s) {
if (LOGI != null && LOGI >= -1 && LOGI <= s.items.length) return LOGI;
if (!sessionSets(s.id).length && !iwPhDone(s, "w")) return -1;
for (let i = 0; i < s.items.length; i++) if (!exDone(s, i)) return i;
return s.items.length;
}
{ const _fix = ACT.fix; ACT.fix = el => { _fix(el); const s = activeSession(); if (!s) return;
const b = document.querySelector('.iw-row.ph .ck[data-k="' + el.dataset.k + '"]'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b);
if (el.dataset.k[0] === "w" && LOGI === -1 && iwPhDone(s, "w")) setTimeout(() => { if (LOGI === -1 && PAGE && PAGE.kind === "log") iwFlip(1); }, 650); }; }
function iwPop(b) { if (!b) return; b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
{ const _tick = ACT.tick; ACT.tick = function (el) { const i = el.dataset.i, k = el.dataset.k; const r = _tick.apply(this, arguments);
try { iwUnlockAudio(); const b = document.querySelector('.iw-row.tr[data-i="' + i + '"][data-k="' + k + '"] .ck'); if (b && b.closest(".iw-row").classList.contains("done")) iwPop(b); } catch (_) {}
return r; }; }
let IWAU = false;
function iwUnlockAudio() { if (IWAU) return; IWAU = true; try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (_) {}
try { ensureAudio(); if (!AC) return; const b = AC.createBuffer(1, 1, 22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0); } catch (_) {} }
document.addEventListener("touchend", iwUnlockAudio, { once: true, passive: true });
document.addEventListener("click", iwUnlockAudio, { once: true });
function beep() {
try { iwUnlockAudio(); ensureAudio(); if (!AC) return; const now = AC.currentTime, vol = S.settings.vol == null ? 1 : S.settings.vol; if (!vol) return;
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
ACT.miniSkip = () => { const s = activeSession(); if (!s) return; const cur = pickLogi(s); let n = s.items.length;
for (let j = cur + 1; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
LOGI = Math.min(s.items.length, n); haptic(); paintMini(); };
const IWCH = { W: 330, T: 22, Bm: 136, Lx: 8, Rx: 322 };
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
{ const _os3 = openSheet; openSheet = function (title, sub, html, opts) {
const nm = (opts && opts.name) || title, sh = $("#sheet"), was = sh.classList.contains("on");
sh.classList.toggle("pz", nm === "iwpause");
const r = _os3.apply(this, arguments);
if (!was && !SHBACK && (opts && opts.tall)) { sh.classList.remove("rise"); void sh.offsetWidth; sh.classList.add("rise"); $$(".sbody .iw-lr, .sbody .xp-r", sh).slice(0, 14).forEach((b, k) => b.style.setProperty("--k", k)); }
return r; }; }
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
const iwISO = dt => dt.getFullYear() + "-" + pad2(dt.getMonth() + 1) + "-" + pad2(dt.getDate());
const iwDT = d => new Date(d + "T12:00:00");
const iwStepOf = (ex, top) => ex.eq === "bw" ? 1 : top && top < 30 ? (ex.eq === "db" ? 1 : 1.25) : (ex.step || 2.5);
function iwTopFor(exId) {
const ex = getEx(exId) || {}; if (ex.eq === "bw") return 0;
const s = activeSession();
if (s) { const i = s.items.findIndex(it => it.ex === exId); if (i >= 0) { const R = rowsFor(s, i); if (R && R.rows[0] && R.rows[0].kg) return R.rows[0].kg; } }
const H = histFor(exId); for (let k = H.length - 1; k >= 0; k--) { const m = Math.max(...H[k].sets.map(x => x.kg || 0)); if (m) return m; }
return { bb: 60, smith: 50, db: 20, machine: 50, plate: 80, cable: 30 }[ex.eq] || 30;
}
const IWLONG = {};
function iwHistAll(exId) {
const s = activeSession(), H = histFor(exId, s ? s.id : undefined).map(x => ({ d: x.d, sets: x.sets }));
if (s) { const now = sessionSets(s.id).filter(x => x.exId === exId); if (now.length) H.push({ d: s.d || iwISO(new Date()), sets: now, today: 1 }); }
const past = H.filter(x => !x.today).length;
if (past >= 2) return { H, demo: false };
const t = H.find(x => x.today), L = iwLong(exId).filter(x => !t || x.d < t.d);
return { H: t ? L.concat([t]) : L, demo: true };
}
function iwSample(s, it, ex) { const L = iwLong(it.ex), from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from); return L.filter(x => x.d >= f); }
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
{ const p = P[pk]; g += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="#E6C594" stroke="#000" stroke-width="2.2"/>'; }
g += '<g class="hx-scrub" style="opacity:0"><line class="hx-sl" y1="' + (T - 6) + '" y2="' + Bm + '" stroke="rgba(235,235,245,.5)" stroke-width="1"/><circle class="hx-sp" r="5.5" fill="' + C[0] + '" stroke="#000" stroke-width="2.2"/></g>';
IWHX = { P, list, V, bw, W };
return '<svg class="hx-svg" id="hxsvg" viewBox="0 0 ' + W + " " + Hh + '"><defs><linearGradient id="hxf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[1] + '" stop-opacity=".38"/><stop offset="1" stop-color="' + C[1] + '" stop-opacity="0"/></linearGradient></defs>' + g + "</svg>";
}
function vIwHist() {
const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, R = P.r || "M";
const { H: H0, demo } = iwHistAll(P.ex), H = iwDays(H0), U = bw ? "reps" : "kg", f = v => bw ? String(Math.round(v)) : fmtKg(Math.round(v * 100) / 100);
const top = x => bw ? Math.max(...x.sets.map(z => z.reps)) : Math.max(...x.sets.map(z => z.kg || 0));
const better = (z, b) => bw ? z.reps > b.reps : (z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps);
const best = x => x.sets.reduce((a, z) => better(z, a) ? z : a);
const today = iwDT(iwISO(new Date())), days = { W: 7, M: 30, "6M": 182, Y: 365 }[R];
let list, from = null;
if (R === "D") list = H.slice(-1);
else if (R === "All") list = H.slice();
else { const fd = new Date(today); fd.setDate(fd.getDate() - days + 1); from = iwISO(fd); list = H.filter(x => x.d >= from); }
let run = -1; const isPB = {}; H.forEach(x => { const t = top(x); if (t > run && run >= 0) isPB[x.d] = 1; run = Math.max(run, t); });
const back = '<button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button>";
let h = '<div class="hx" style="--h1:' + C[0] + ";--h2:" + C[1] + ";--h3:" + C[2] + '"><div class="hx-nav">' + back + "<h1>" + esc(ex.n) + "</h1><span></span></div>";
h += '<div class="hx-seg">' + IWHXR.map(r => '<button class="' + (r === R ? "on" : "") + '" data-a="iwHxR" data-r="' + r + '">' + r + "</button>").join("") + "</div>";
const vals = list.map(top), mx = vals.length ? Math.max(...vals) : 0;
const lab = R === "D" ? (list[0] ? (list[0].today ? "Today" : "Last workout") : "Last workout") : bw ? "Most reps" : "Top weight";
const sub = !list.length ? "No workouts in this time" : R === "D" ? iwLong2(list[0].d) : (R === "All" ? iwShort(list[0].d) + ", " + list[0].d.slice(0, 4) : iwShort(from)) + " to today";
h += '<div class="hx-hd"><span>' + lab + "" + "</span><b>" + (list.length ? f(mx) : "0") + "<small>" + U + "</small></b><i>" + sub + "</i></div>";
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
+ tile("Top set", (bw ? "" : f(bs.kg || 0) + " kg × ") + bs.reps + (bw ? " reps" : ""), 1)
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
const iwAgo = d => { const n = Math.round((iwDT(iwISO(new Date())) - iwDT(d)) / 864e5); return n <= 0 ? "today" : n === 1 ? "yesterday" : n < 14 ? n + " days ago" : n < 60 ? Math.round(n / 7) + " weeks ago" : Math.round(n / 30) + " months ago"; };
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
const IWCOOLHD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12L12.00 2.50M12.00 6.30L14.14 3.92M12.00 6.30L9.86 3.92M12 12L3.77 7.25M7.06 9.15L6.07 6.11M7.06 9.15L3.93 9.82M12 12L3.77 16.75M7.06 14.85L3.93 14.18M7.06 14.85L6.07 17.89M12 12L12.00 21.50M12.00 17.70L9.86 20.08M12.00 17.70L14.14 20.08M12 12L20.23 16.75M16.94 14.85L17.93 17.89M16.94 14.85L20.07 14.18M12 12L20.23 7.25M16.94 9.15L20.07 9.82M16.94 9.15L17.93 6.11"/></svg>';
{ const _il = ACT.iwList; ACT.iwList = function () { const r = _il.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = IWCOOLHD; } return r; }; }
function vPreview(dk) {
const d = today(), items = itemsForDay(dk, d), lab = ssLabels(items), wk = programWeek(d), kind = iwKindDk(dk) || "chest", C = IWC[kind];
const mus = {}; let sets = 0;
items.forEach(it => { const m = tagsOf(it.ex)[0]; mus[m] = (mus[m] || 0) + it.n; sets += it.n; });
const mins = 10 + Math.round(items.reduce((a, it) => a + it.n * (((getEx(it.ex) || {}).rest || 90) + 45), 0) / 60) + 5;
const act = activeSession(), mine = act && act.dayKey === dk, art = typeof w7img === "function" ? w7img(dk) : "";
const wd = new Date().toLocaleDateString("en-US", { weekday: "long" });
let h = '<div class="dp kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">';
h += '<div class="dp-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + '</button><button class="gl8 sm" data-a="prevMenu" data-day="' + dk + '" aria-label="Options">' + IWI3.dots + "</button></div>";
h += '<div class="dp-hd">' + (art ? '<img class="dp-art' + (kind === "legs" ? " l" : "") + '" alt="" src="' + art + '" decoding="sync">' : "")
+ '<span class="dp-ey">' + (mine ? "In progress" : ((typeof brainQueue === "function" ? brainQueue(d, 1)[0] : dayKeyFor(d)) === dk ? "Today · " : "") + "Week " + wk) + "</span><h1>" + esc(DAYS[dk].name).replace(/ (\S+ \S)$/, " <span class=\"nw\">$1</span>") + "</h1></div>";
h += '<div class="dp-grid"><div><span>Exercises</span><b>' + items.length + '</b></div><div><span>Sets</span><b>' + sets + '</b></div><div><span>Time</span><b>' + mins + "<small>MIN</small></b></div></div>";
const ms = Object.keys(mus).sort((a, b) => mus[b] - mus[a]);
h += '<div class="dp-mus">' + ms.map(m => '<button class="dp-m" data-a="muscle" data-m="' + esc(m) + '"><b>' + esc(m) + "</b></button>").join("") + "</div>";
h += '<div class="dp-eh"><h2>Today\'s plan</h2><button class="gl8 sm" data-a="addExDay" data-day="' + dk + '" aria-label="Add exercise">' + IWI3.plus + "</button></div>";
h += '<div class="dp-list"><div class="dp-r ph"><span class="dp-n w">W</span><span class="dp-t"><b>Warm-up</b><span>4 moves</span></span><span class="dp-v">5 min</span></div>';
let n = 0;
items.forEach((it, i) => {
const ex = exFor(it); if (!ex) return;
const r = it.rr && it.rr[0] ? it.rr[0] : ex.r, rr = r[0] === r[1] ? String(r[0]) : r[0] + "-" + r[1];
const tag = lab[i] || String(++n); if (lab[i]) n++;
const ssTop = lab[i] && /1$/.test(lab[i]), ssEnd = lab[i] && !/1$/.test(lab[i]);
h += '<button class="dp-r' + (ssTop ? " ss1" : ssEnd ? " ss2" : "") + '" data-a="exOpts" data-i="' + i + '" data-day="' + dk + '"><span class="dp-n">' + tag + '</span><span class="dp-t"><b>' + esc(iwNmS(ex.n, 30)) + "</b><span>" + esc(tagsOf(it.ex).slice(0, 2).join(", ")) + "</span></span>"
+ '<span class="dp-v">' + it.n + (it.n === 1 ? " set" : " sets") + "</span></button>";   // 15.26: sets only, no rep range
});
h += "</div>";
h += '<div class="dp-go kd-' + kind + '">' + (act ? (mine ? '<button class="dp-btn" data-a="resume">Resume Workout</button>' : '<button class="dp-btn soft" data-a="resume">Resume ' + esc(act.name) + "</button>")
: '<button class="dp-btn" data-a="start" data-day="' + dk + '">Start Workout</button>') + "</div></div>";
return h;
}
if (/slowmo/.test(location.search)) { const _an = Element.prototype.animate; Element.prototype.animate = function () { const a = _an.apply(this, arguments); try { a.playbackRate = .12; } catch (_) {} return a; }; }
let IWFIGN = 0;
const IWICO = {"c-adductor-side-lunge":"<path d=\"M91.9,83.1c1.7,0.3 3.4,1.0 4.9,1.9c1.2,-0.6 2.7,-0.7 4.1,-0.2c1.7,0.6 3.0,2.2 3.2,4.1l2.1,15.4c0.2,2.0 -0.8,3.9 -2.6,4.7l-5.8,2.7l18.8,13.8l25.8,15.6l11.4,4.2c1.8,0.6 2.7,2.6 2.1,4.5c-0.6,1.8 -2.5,2.8 -4.4,2.3l-12.0,-3.5c-0.1,-0.0 -0.3,-0.1 -0.5,-0.2c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1l-27.4,-13.9c-0.0,-0.0 -0.1,-0.0 -0.1,-0.0c-0.1,-0.0 -0.3,-0.1 -0.4,-0.2l-23.5,-15.2c-0.9,0.0 -1.8,0.0 -2.7,-0.1c-0.3,-0.0 -0.7,-0.1 -1.0,-0.2l-4.0,1.9c-0.6,0.2 -1.2,0.4 -1.9,0.3l-8.2,4.5l-5.5,22.3c-0.0,0.0 -0.0,0.0 -0.0,0.0c-0.3,1.4 -1.4,2.6 -2.8,3.0l-12.1,3.5c-1.8,0.5 -3.8,-0.4 -4.4,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.5l9.6,-3.5l3.4,-22.5c0.0,-0.3 0.1,-0.6 0.1,-0.9c-0.9,-1.1 -1.2,-2.8 -0.4,-4.3l6.4,-12.2c0.0,-0.0 0.0,-0.0 0.0,-0.1c0.0,-0.0 0.0,-0.1 0.1,-0.2l12.1,-19.9c0.9,-1.6 2.7,-2.5 4.6,-2.4c1.4,0.0 2.7,0.7 3.7,1.8c1.6,-0.3 3.5,-0.2 5.2,0.0zM77.9,107.0c0.1,-0.1 0.3,-0.2 0.4,-0.2c0.4,-1.9 0.6,-4.0 0.7,-6.2l-5.4,7.9l-1.5,2.4z\"/><circle cx=\"94\" cy=\"65\" r=\"10.5\"/>","c-biceps-wall-stretch":"<path d=\"M110.5,69.2c0.1,0.0 0.2,0.0 0.4,0.1c1.7,0.1 3.2,1.0 4.1,2.5l10.8,18.8c0.0,0.0 0.0,0.0 0.0,0.0c0.4,0.8 0.6,1.8 0.5,2.8l-1.5,10.9c-0.3,2.0 -2.1,3.5 -4.2,3.3c-2.0,-0.1 -3.6,-1.9 -3.5,-4.0l0.3,-9.5l-4.3,-6.5c-2.1,5.1 -4.6,11.2 -5.7,16.8c-0.0,0.3 -0.1,0.7 -0.2,1.0l9.6,24.3c0.2,0.5 0.3,1.0 0.3,1.6l1.6,22.4l7.3,2.5c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-9.9,-2.5c-0.4,-0.1 -0.8,-0.2 -1.2,-0.5c-0.8,-0.5 -1.5,-1.4 -1.7,-2.4c-0.0,-0.1 -0.0,-0.3 -0.0,-0.4l-3.9,-23.9l-7.7,-16.7l-6.2,16.6l-4.3,21.0l5.6,2.1c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.0,-2.5c-1.9,-0.5 -3.2,-2.3 -2.9,-4.3l2.8,-25.0c0.0,-0.3 0.0,-0.6 0.1,-0.9c0.0,-0.0 0.0,-0.1 0.0,-0.2l8.4,-27.3c0.0,-1.0 0.3,-2.1 0.9,-3.3c2.4,-5.5 4.0,-12.4 5.3,-17.9l-11.5,3.5c-0.1,0.0 -0.2,0.0 -0.4,0.1l-25.1,5.4c-1.2,0.2 -2.4,-0.0 -3.3,-0.8v61c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,48c0.4,-0.3 0.9,-0.6 1.5,-0.7l24.6,-6.5l21.9,-8.0c1.5,-0.5 3.1,-0.3 4.5,0.4c0.1,0.0 0.2,0.0 0.4,0.1z\"/><circle cx=\"115\" cy=\"50\" r=\"10.5\"/>","c-calf-wall-stretch":"<path d=\"M95.8,74.4c0.7,-2.4 2.3,-4.0 4.2,-4.9c0.0,-0.0 0.0,-0.0 0.0,-0.0c1.4,-1.1 3.4,-1.4 5.1,-0.7l1.0,0.4c0.0,0 0.0,0.0 0.0,0.0c0.1,0.0 0.2,0.0 0.3,0.1c0.8,0.0 1.6,0.2 2.4,0.7l2.1,1.2l16.5,6.8l21.4,-10.5c1.0,-0.5 2.2,-0.5 3.2,-0.0v-29.4c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v113c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-67.8l-17.2,9.6c-0.2,0.1 -0.5,0.2 -0.7,0.3c-1.2,0.4 -2.6,0.3 -3.7,-0.3l-19.4,-10.1c-2,5.3 -5.3,13.2 -6.8,20.4l16.5,12.5c1.1,0.8 1.9,2.0 2.1,3.4l3.5,24.8l8.6,3.5c1.7,0.7 2.6,2.7 2.0,4.5c-0.6,1.8 -2.6,2.7 -4.4,2.2l-10.9,-3.5c-1.4,-0.3 -2.5,-1.5 -2.9,-3.0l-5.6,-24.7l-17.0,-11.3l-16.1,21.2c-0.0,0.0 -0.0,0.1 -0.1,0.1c-0.1,0.2 -0.3,0.4 -0.5,0.5l-12.9,12.5l3.6,1.2c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.1,-2.5c-1.4,-0.3 -2.5,-1.4 -2.9,-2.9c-0.3,-1.3 0.0,-2.7 0.9,-3.7l15.8,-18.4l16.7,-24.4c0.1,-0.7 0.3,-1.5 0.7,-2.4c3.5,-8.6 4.9,-20.3 6.4,-25.4zM151.6,75.1c0.3,-0.0 0.6,-0.0 0.8,0.0v-0.5z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-cat-cow":"<path d=\"M128.4,87.5c1.9,-0.9 3.6,-0.8 4.9,-0.1c0.4,0.1 0.9,0.3 1.3,0.6c1.5,1.0 2.4,2.8 2.2,4.7l-0.0,0.4c0.0,0.1 0.0,0.2 0.0,0.3c0.0,0.1 0.0,0.2 0.0,0.4l9.1,24.2c0.1,0.3 0.2,0.7 0.3,1.2c0.0,0.1 0.0,0.3 0.0,0.5l0.4,22.9c0.0,0.9 -0.3,1.8 -0.9,2.5h14.0c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-125c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l24.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.7,-4.3l21.4,-11.4l-0.8,-27.4c-0.0,-2.1 1.0,-4.2 2.9,-5.3c1.8,-1.1 4.2,-1.1 6.0,-0.0c0.7,0.4 1.4,1.0 1.9,1.8c10.9,3.9 22.7,-0.3 28.6,-4.3zM139.1,143.2l-1.5,-22.1l-2.6,-5.9l-0.4,5.1l-0.5,22.8c-0.0,0.9 -0.3,1.7 -0.8,2.4h7c-0.5,-0.6 -0.8,-1.3 -0.9,-2.2zM126.1,143.1l-0.5,-22.8c-0.0,-0.1 -0.0,-0.2 0,-0.4c0,-0.0 0,-0.0 0.0,-0.1l0.5,-12.8c-5.6,2.0 -13.7,2.5 -21.5,1.0l5.4,16.4c0.8,2.6 -0.4,5.4 -2.9,6.4l-25.2,11.8c-0.0,0.0 -0.1,0.0 -0.1,0.0l-6.3,2.7h51.7c-0.5,-0.6 -0.8,-1.4 -0.8,-2.4zM68.7,144.6c-0.2,-0.5 -0.4,-1.1 -0.3,-1.7l-7.2,2.5c-0.1,0.0 -0.2,0.0 -0.3,0.1h8.5c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8z\"/><circle cx=\"151\" cy=\"79\" r=\"10.5\"/>","c-childs-pose":"<path d=\"M92.3,131.1c-1.1,0.0 -2.2,-0.1 -3.1,-0.4l-0.9,0.4l-8.9,9.9c-0.6,0.7 -1.5,1.2 -2.4,1.4l-18.2,4.0h57.7l-17.7,-1.3c-1.9,-0.1 -3.5,-1.3 -4.3,-3.0c-0.7,-1.7 -0.5,-3.7 0.6,-5.3c0.5,-0.6 1.1,-1.1 1.8,-1.5l10.4,-5.1c-5.9,-0.1 -11.3,0.5 -14.8,0.9zM48.2,144.9c0,-0.0 -0.0,-0.0 -0.0,-0.0c-1.7,0.0 -3.4,-1.0 -3.9,-2.8c-0.5,-2.0 0.5,-4.1 2.5,-4.7l13.4,-4.2c2.1,3.7 6.1,6.2 10.7,6.2c6.7,0 12.3,-5.5 12.3,-12.3c0,-1.5 -0.2,-3.0 -0.8,-4.3l3.6,-4.5c0.3,-0.4 0.8,-0.8 1.3,-1.1c1.5,-1.7 3.7,-2.9 6.3,-3.1c6.4,-0.8 19.3,1.5 29.9,3.4c1.9,0.0 3.5,0.6 4.7,1.5c1.9,0.8 3.3,2.5 3.6,4.6c0.1,0.7 0.0,1.4 -0.0,2.2c0.0,0.3 0,0.6 -0.0,0.9c-0.0,0.3 -0.0,0.6 -0.1,0.9c0.0,0.3 0.0,0.6 -0.0,0.9c-0.2,2.1 -1.6,4.0 -3.6,4.9l-8.5,3.6l-0.3,0.2l14.2,2.8l9.6,0.4c1.9,0.0 3.4,1.6 3.4,3.6c0,0.9 -0.3,1.8 -1.0,2.5h5.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-116c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h14c-0.3,-0.4 -0.6,-0.9 -0.7,-1.5z\"/><circle cx=\"71\" cy=\"127\" r=\"10.5\"/>","c-cross-body-shoulder-stretch":"<path d=\"M99.2,80.8l1.0,0.0c0.2,0.3 0.4,0.7 0.8,1.0l8.1,8.1c-0.4,3.4 -0.7,7.0 -0.6,10.3c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.6 -2.0,-21.7c-0.9,-0.4 -1.7,-1.2 -2.2,-2.1c-0.8,-1.6 -0.7,-3.6 0.2,-5.2c1.0,-1.5 2.8,-2.4 4.7,-2.2l13.2,1.0c0.8,-0.6 1.8,-1.0 2.9,-1.0c1.5,-0.0 2.9,0.5 3.9,1.6l0.1,0.0l24.9,1.6c2.1,0.1 3.7,1.9 3.6,4.0c-0.0,2.1 -1.8,3.7 -3.9,3.7l-17.2,-0.2l-1.2,-2.1c-0.8,-1.3 -2.1,-2.3 -3.5,-2.8l9.0,15.0c1.2,2.0 0.6,4.7 -1.4,6.1c-1.8,1.1 -4.2,0.8 -5.6,-0.6l-14.5,-14.3c-1.5,-1.4 -1.5,-3.8 -0.1,-5.4c0.3,-0.3 0.7,-0.6 1.1,-0.8c-0.0,-0.5 -0.0,-1.1 0.1,-1.7c-0.9,0.2 -1.7,0.7 -2.4,1.5c-1.3,1.4 -1.7,3.3 -1.3,5.0l-4.6,-0.0c1.1,1.0 2.6,1.6 4.2,1.6z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","c-doorway-chest-stretch":"<path d=\"M95.8,73.7c1.1,-2.2 3.0,-3.5 5.1,-4.0c0.8,-0.4 1.7,-0.6 2.6,-0.6c1.1,0.0 2.3,0.4 3.1,1.2c0.1,0.0 0.2,0.1 0.4,0.2c0.1,0.0 0.2,0.1 0.3,0.2c0.4,0.1 0.9,0.2 1.3,0.5l10.0,5.4l1.1,-15.9c0.1,-2.1 1.9,-3.7 4.0,-3.6c0.4,0.0 0.9,0.1 1.3,0.3c0,0 0,-21.4 0,-21.4c0,-1.3 1.1,-2.5 2.5,-2.5h20c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-17.5v112.5c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-63.2c-0.1,0.0 -0.2,0.1 -0.3,0.2c-1.3,0.7 -2.9,0.7 -4.2,0l-10.3,-4.7c-3,5.3 -8.9,14.0 -12.0,22.1l14.8,22.6c0.1,0.2 0.2,0.4 0.4,0.7c0.1,0.2 0.2,0.4 0.2,0.7l8.2,24.3l8.9,2.8c1.8,0.5 2.9,2.5 2.3,4.3c-0.5,1.8 -2.4,3 -4.2,2.5l-10.8,-2.5c-0.9,-0.1 -1.8,-0.7 -2.5,-1.5c-0.2,-0.3 -0.4,-0.6 -0.5,-1.0l-10.7,-24.8l-14.1,-19.3l-9.5,19.7l-7.6,20.6l5.1,1.9c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.8,-2.5c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1c-2.0,-0.6 -3.2,-2.8 -2.6,-4.9l6.8,-25.2c0.0,-0.0 0.0,-0.1 0.0,-0.2c0.0,-0.2 0.1,-0.4 0.2,-0.6l11.6,-27.8c0.2,-1.0 0.6,-2.1 1.4,-3.2c0.1,-0.3 0.3,-0.6 0.5,-0.9l1.8,-5.3c0.0,-0.2 0.1,-0.4 0.3,-0.7c0.0,-0.0 0.0,-0.1 0.0,-0.1l4.2,-7.1c1.8,-4.3 3.2,-8.3 4.5,-10.7z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-easy-walk":"<path d=\"M94.8,75.0c0.5,-2.4 2.0,-4.1 3.9,-5.1c1.0,-1.0 2.5,-1.5 4.0,-1.3c0.6,0.0 1.2,0.2 1.7,0.5c0.1,0.0 0.2,0.0 0.4,0.0c0.1,0.0 0.2,0.0 0.4,0.1c1.6,-0.0 3.2,0.7 4.2,2.0l12.2,16.2l9.8,5.0c1.8,0.9 2.6,3.1 1.7,5.0c-0.8,1.8 -3.0,2.7 -4.9,2.0l-11.2,-4.4c-0.7,-0.2 -1.3,-0.7 -1.8,-1.3l-6.0,-7.0c-1.6,5.1 -3.5,11.4 -4.1,17.0c-0.0,0.4 -0.0,0.8 -0.1,1.2l10.6,22.7c0.0,0.1 0.0,0.2 0.1,0.3l10.2,24.6l8.1,2.8c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.1,-2.5c-1.1,-0.3 -2.1,-1.1 -2.6,-2.2l-12.9,-25.3l-9.6,-17.8l-10.1,18.8l-10.9,21.4l4.6,1.8c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.1,-2.5c-1.4,-0.4 -2.5,-1.5 -2.8,-3.0c-0.0,-0.1 -0.0,-0.2 -0.0,-0.4c-0.0,-0.6 0,-1.3 0.2,-2.0l10.9,-26.3c0.0,-0.1 0.0,-0.2 0.1,-0.3l12.1,-25.6c0.0,-0.8 0.2,-1.8 0.6,-2.8c0.4,-1.3 0.8,-2.8 1.2,-4.3c-0.1,0.1 -0.3,0.3 -0.5,0.4l-10.3,8.4c-1.6,1.3 -3.9,1.1 -5.3,-0.4c-1.4,-1.5 -1.3,-3.9 0.1,-5.3l9.2,-9.1l10.2,-14.5c0.0,-0.1 0.0,-0.3 0.1,-0.4z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","c-glute-stretch-seated":"<path d=\"M100.4,106.2c1.7,0.5 3.3,1.3 4.7,2.4c0.8,-0.3 1.7,-0.4 2.6,-0.3l8.6,1.2c0.7,0.0 1.5,0.3 2.2,0.8c1.3,0.9 2.0,2.5 1.8,4.2c-0.1,1.5 -1.1,2.8 -2.4,3.4c-0.1,0.0 -0.2,0.1 -0.4,0.1l-2.1,0.8c0.0,0.0 0.0,0.0 0.0,0.0c1.0,0.9 1.6,2.1 1.7,3.4l2.5,23.2l9.2,2.6c1.8,0.5 2.9,2.4 2.4,4.3c-0.1,0.6 -0.4,1.1 -0.9,1.6h9.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-87c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h69.4l-7.2,-1.5c-0.6,-0.1 -1.2,-0.4 -1.7,-0.8c-0.6,-0.5 -1.1,-1.3 -1.3,-2.2l-3.0,-15.1l-9.8,11.6c-1.4,1.6 -3.6,2.4 -5.7,2.0c-0.9,-0.1 -1.7,-0.5 -2.4,-1.0c-0.9,-0.0 -1.8,-0.1 -2.7,-0.4c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-1.7,0.1 -3.4,-0.5 -4.6,-1.7l-19.7,-20.1c-0.2,-0.2 -0.5,-0.5 -0.7,-0.8c-1.0,-1.6 -1.1,-3.6 -0.2,-5.3c0.9,-1.6 2.6,-2.7 4.6,-2.7l20.8,0.1c-1.5,0.6 -2.8,2.0 -3.2,3.8c-0.4,1.8 0.1,3.6 1.2,4.8l-6.5,0.5l6.7,6.1c0.4,-1.8 0.8,-3.7 1.1,-5.5c0.3,0.2 0.8,0.4 1.2,0.5l12.8,3.5c0.0,0 0.0,0.0 0.0,0.0c2.1,0.6 4.4,-0.0 6.0,-1.6c1.2,-1.3 1.8,-3.0 1.6,-4.8l-1.5,0.6c-0.0,1.4 -0.6,2.8 -1.9,3.6c-0.5,0.3 -1.1,0.6 -1.7,0.7c-0.6,0.1 -1.3,0.0 -2.0,-0.0l-12.8,-3.5c-2.0,-0.5 -3.2,-2.6 -2.7,-4.6c0.4,-2.0 2.4,-3.3 4.5,-2.9l1.7,0.3l-2.1,-2.8c-0.0,0.3 -0.0,0.6 0,0.9c-0.4,-0.0 -0.9,0.0 -1.3,0.1c0.1,-0.8 0.2,-1.5 0.4,-2.2l-0.5,-0.7c-1.1,-1.5 -1.3,-3.5 -0.5,-5.2c0.7,-1.7 2.4,-2.8 4.3,-3.0c1.8,-0.1 3.5,0.7 4.6,2.1c1.7,-0.1 3.5,0.0 5.2,0.5zM100.2,110.5c-0.8,-1.3 -2.1,-2.2 -3.6,-2.7l5.1,8.0l0.6,-0.2c-0.3,-0.7 -0.5,-1.6 -0.4,-2.4z\"/><circle cx=\"105\" cy=\"89\" r=\"10.5\"/>","c-hamstring-stretch":"<path d=\"M90.5,100.3c1.7,-1.8 3.8,-2.5 6,-2.4c1.6,-0.3 3.4,0.0 4.6,1.2l2.6,2.4l15.8,13.9l19.1,12.1c1.5,-0.5 3.2,0.0 4.1,1.4c1.0,1.6 0.6,3.7 -0.8,4.9l-8.7,6.3c-0.8,0.6 -1.9,0.9 -3.0,0.7l-25.7,-2.8l-28.6,-1.0c-1.7,-0.0 -3.3,-0.8 -4.3,-2.1c-0.2,-0.1 -0.4,-0.3 -0.7,-0.5c-0.2,-0.2 -0.4,-0.4 -0.6,-0.6l-11.1,-7.2l-0.0,9.4l8.9,2.5c1.8,0.5 2.9,2.4 2.4,4.3c-0.0,0.2 -0.1,0.4 -0.2,0.6h77.7c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-101c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h9.7l-2.3,-0.5c-1.7,-0.2 -3.2,-1.7 -3.3,-3.6l-2.1,-21.6c-0.1,-1.1 0.0,-2.3 0.6,-3.4c1.3,-2.2 4.2,-3.1 6.6,-2.0c0.1,0.0 0.2,0.1 0.3,0.1c0.0,0.0 0.0,0.0 0.1,0.0l15.9,8.8c7.3,-6.9 14.0,-16.7 18,-21.0zM88.6,126.2l16.7,1.5c0.0,0.0 0.1,0.0 0.2,0.0c0.1,0.0 0.3,0.0 0.4,0.0l23.2,4.6c-0.2,-0.0 -0.3,-0.2 -0.5,-0.3l-11.8,-8.0l-2.0,-1.1c-0.2,-0.1 -0.4,-0.2 -0.6,-0.4l-2.7,-2.1l-0.9,-0.6c-0.1,-0.0 -0.2,-0.1 -0.4,-0.3l-3.6,-2.9l-4.3,-3.3c-3.2,3.2 -8.6,7.9 -13.5,13.0z\"/><circle cx=\"113\" cy=\"87\" r=\"10.5\"/>","c-hip-flexor-stretch":"<path d=\"M87.8,35.3c2.0,2.5 8.3,20.1 8.6,24.2c0.1,2.2 1.4,6.2 2.9,8.7c2.3,4.0 3.0,4.5 5.4,4.0c2.3,-0.4 3.9,0.4 10.0,5.7c8.6,7.4 11.4,11.6 13.6,20.3c1.2,5.0 2.1,6.6 3.7,7.1c3.1,0.9 5.7,3.5 7.3,7.1c2.1,4.9 0.7,26.8 -1.8,29.3c-2.3,2.3 -3.3,2.3 -5.8,-0.1c-1.5,-1.5 -2,-3.3 -2.0,-7.7c0,-3.1 -0.2,-8.0 -0.6,-10.9c-0.7,-6.2 -0.2,-6.0 -18.0,-6.4l-13.2,-0.2l-6.6,8.4c-13.7,17.5 -14.8,18.1 -33.2,18.7c-14.2,0.4 -16.2,-0.0 -16.2,-4.3c0,-3.5 1.6,-4.2 14.7,-5.7c6.7,-0.8 12.9,-2.0 13.8,-2.7c0.8,-0.7 5.8,-7.4 11.0,-15.0l9.4,-13.7l-0.8,-15.3c-0.7,-13.0 -1.4,-17.9 -5.1,-32.5c-3.6,-14.3 -4.1,-17.4 -3.0,-18.7zM39.5,151c0,-1.3 1.1,-2.5 2.5,-2.5h114c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-114c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"107\" cy=\"60\" r=\"10.5\"/>","c-lat-stretch":"<path d=\"M103.2,113.6c-0.0,0 -0.0,0 -0.0,0c0.0,-0.5 0.1,-1.0 0.1,-1.6c0,-6.7 -5.5,-12.3 -12.3,-12.3c-4.6,0 -8.6,2.5 -10.7,6.3l-4.7,-0.5c-0.1,-0.0 -0.1,-0.0 -0.2,-0.0c-0.1,-0.0 -0.2,-0.0 -0.4,-0.1l-11.2,-3.3h-0.3v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2l0,-18h-19.3v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2l0,-18h-2.8c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h18.6c-0.4,-0.7 -0.6,-1.5 -0.5,-2.4c0.2,-2.0 2.0,-3.6 4.1,-3.4l18.7,1.3c0.4,0.0 0.9,0.0 1.3,0.2c0.0,0.0 0.1,0.0 0.2,0.0l15.2,5.6l8.1,0.5c1.2,-1.0 2.8,-1.7 4.7,-1.8c4.8,-0.1 15.6,1.3 24.0,0.1c1.3,-0.2 2.5,-0.2 3.5,0.0c0.8,0.0 1.6,0.2 2.3,0.6c1.9,0.9 3.2,2.9 3.2,5.1l1.1,29.1l17.2,5.9c0.0,0.0 0.0,0.0 0.0,0.0l6.8,2.4c1.7,0.6 2.7,2.5 2.2,4.3c-0.1,0.5 -0.4,1.1 -0.8,1.5h3.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-140c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h118.9l-2.6,-0.5c-0.0,-0.0 -0.0,-0.0 -0.1,-0.0l-23.2,-4.8c-1.8,-0.3 -3.3,-1.7 -3.9,-3.6c-0.3,-1.0 -0.2,-2.2 0.1,-3.2l6.7,-21.4c-7.1,0.2 -14.7,1.6 -18.5,1.8zM153.7,145.3c-0.0,0.0 -0.1,0.1 -0.1,0.1l1.0,0z\"/><circle cx=\"91\" cy=\"112\" r=\"10.5\"/>","c-neck-side-stretch":"<circle cx=\"112\" cy=\"62\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M88.5 81.4 L86.0 103.5 L94.0 104.5 L97.5 82.6Z\"/><circle cx=\"93\" cy=\"82\" r=\"4.5\"/><circle cx=\"90\" cy=\"104\" r=\"4\"/><path d=\"M86.0 103.8 L85.5 125.8 L92.5 126.2 L94.0 104.2Z\"/><circle cx=\"90\" cy=\"104\" r=\"4\"/><circle cx=\"89\" cy=\"126\" r=\"3.5\"/><path d=\"M108.5 85.3 L134.3 75.8 L131.7 68.2 L105.5 76.7Z\"/><circle cx=\"107\" cy=\"81\" r=\"4.5\"/><circle cx=\"133\" cy=\"72\" r=\"4\"/><path d=\"M136.6 70.4 L127.2 50.6 L120.8 53.4 L129.4 73.6Z\"/><circle cx=\"133\" cy=\"72\" r=\"4\"/><circle cx=\"124\" cy=\"52\" r=\"3.5\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/>","c-overhead-side-bend":"<path d=\"M111.0,72.4c0.8,0.4 1.7,0.8 2.4,1.4l3.0,-8.4c4.5,-1.8 7.7,-6.2 7.7,-11.4c0,-2.1 -0.5,-4.1 -1.4,-5.8l0.9,-2.5c0.1,-0.3 0.3,-0.7 0.5,-1.0l8.5,-12.6c1.1,-1.7 3.5,-2.2 5.2,-1.1c1.7,1.1 2.3,3.4 1.3,5.2l-7.2,12.8l-10.5,33.2c-0.5,1.7 -2.0,3.1 -3.8,3.5c-0.2,0.0 -0.5,0.0 -0.7,0.1c-2.7,5.2 -8.6,13.7 -12.1,21.7c0.1,0.2 0.2,0.5 0.3,0.7l7.8,24.2c0.0,0.2 0.1,0.4 0.1,0.7l4.4,21.8l6.7,2.6c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-9.1,-2.5c-0.6,-0.1 -1.2,-0.5 -1.7,-1.0c-0.4,-0.4 -0.8,-1.0 -1.0,-1.7l-7.0,-23.4l-8.4,-21.4l-5.6,21.0c-0.0,0.0 -0.0,0.1 -0.0,0.1l-7.0,23.6c-0.2,0.6 -0.5,1.2 -1.0,1.7c-0.4,0.4 -1.0,0.8 -1.7,1.0l-9.1,2.5c-1.8,0.5 -3.7,-0.5 -4.3,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.4l6.7,-2.6l4.4,-22.0c0.0,-0.0 0.0,-0.0 0.0,-0.1l5.8,-28.0c0.4,-2.1 2.0,-3.8 4.1,-4.5c0.0,-0.0 0.1,-0.0 0.1,-0.0c3.7,-7.9 6.1,-17.9 8.3,-23.4c-0.6,-0.8 -1.0,-1.9 -1.1,-3.0l-0.6,-30.1c-0.0,-0.4 -0.0,-0.9 0.0,-1.3c0.3,-1.6 1.4,-2.9 3.0,-3.4l25.1,-8.4c2.0,-0.6 4.1,0.3 4.9,2.3c0.7,2 -0.2,4.2 -2.2,4.9l-11.4,4.4c-0.9,-0.2 -1.9,-0.3 -2.9,-0.3c-6.7,0 -12.3,5.5 -12.3,12.3c0,4.5 2.5,8.5 6.2,10.7l0.4,6.5c1.5,0.1 3.2,0.5 4.7,1.2z\"/><circle cx=\"112\" cy=\"54\" r=\"10.5\"/>","c-overhead-triceps-stretch":"<path d=\"M91.1,77.4c0.1,-2.4 1.3,-4.3 2.9,-5.5l5.1,-9.8c3.0,-2.2 5.0,-5.7 5.1,-9.8l2.7,-5.2c0.8,-1.6 2.5,-2.5 4.2,-2.4c0.1,-0.0 0.3,-0.1 0.5,-0.2c2.0,-0.6 4.1,0.5 4.8,2.5l7.5,22.6c0.0,0.1 0.1,0.4 0.1,0.6c0.1,0.4 0.1,0.9 0.0,1.4c-0.0,0.9 -0.4,1.9 -1.1,2.6c-0.6,0.7 -1.5,1.2 -2.4,1.3l-12.3,3.2c-0.3,4.8 -2.9,15.4 -2.4,23.8c0.0,0.8 0.0,1.6 -0.0,2.3l8.0,25.5c0.1,0.4 0.2,0.9 0.2,1.4l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.0,-24.2l-4.9,-13.0l-2.8,12.6l-3.1,24.6c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0,-0.0 0,-0.0 0,-0.0c0.0,-0.2 0.0,-0.4 0.0,-0.6l4.3,-26.4c-0.1,-0.9 -0.1,-2.0 0.1,-3.2c1.5,-8.3 0.3,-19.2 0.7,-24.0zM114.3,67.4l-2.6,-9.3l-5.0,10.8z\"/><circle cx=\"92\" cy=\"52\" r=\"10.5\"/>","c-pigeon-stretch":"<path d=\"M94.5,72.6c6.2,1.7 9.1,2.9 10.6,4.3c1.7,1.6 5.2,15.2 6.6,25.8l0.8,6.1h-3.8c-2.4,0 -3.8,0.4 -3.8,1.3c0,0.9 3.7,1.7 13.0,2.8c14.1,1.7 16.9,2.9 16.9,7.8c0,4.0 -3.0,6.0 -10.6,7.0c-9.9,1.2 -11.0,1.1 -13.2,-1.2c-2.2,-2.3 -1.3,-2.3 -55.9,0.0c-24,1.0 -26.1,0.8 -26.1,-3.4c0,-3 1.9,-4.0 9,-4.9c8.1,-1.0 29.2,-4.3 39.2,-6.1l8.7,-1.5v-6.2c0,-15.5 2.4,-29.7 5.4,-31.7zM29.5,135c0,-1.3 1.1,-2.5 2.5,-2.5h136c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-136c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"98.5\" cy=\"59.5\" r=\"10.5\"/>","c-puppy-pose":"<path d=\"M82.2,128.6c-1.8,1.1 -3.7,1.4 -5.5,1.1l-4.9,2.4l-8.1,9.4c-0.7,0.9 -1.7,1.5 -2.9,1.7l-19.8,3.0l100.1,0l-10.5,-1.4c-0.0,-0.0 -0.1,-0.0 -0.2,-0.0l-24.9,-4.8c-2.5,-0.3 -4.4,-2.5 -4.4,-5.1l0.0,-19.7c-7.4,4.8 -14.3,10.7 -18.6,13.4zM34.2,143.8c-1.9,0.1 -3.6,-1.2 -4.0,-3.1c-0.4,-2.0 0.8,-4.0 2.9,-4.5l12.0,-2.7c1.4,5.1 6.2,8.8 11.8,8.8c6.7,0 12.3,-5.5 12.3,-12.3c0,-2.7 -0.9,-5.3 -2.4,-7.4l2.5,-3.3c0.3,-2 1.4,-3.8 3.4,-5.1c5.5,-3.5 17.7,-9.1 26.4,-15.9c1.0,-0.9 2.0,-1.5 3.0,-1.8c1.2,-0.6 2.8,-0.8 4.2,-0.4c1.7,0.4 3.1,1.6 3.9,3.2c0.2,0.2 0.3,0.4 0.5,0.7c0.1,0.2 0.3,0.5 0.4,0.7c0.9,1.1 1.5,2.6 1.4,4.2l-0.1,2.6l5.5,21.7l22.0,8.1c0,0 0,0 0,0l9.7,3.4c1.8,0.6 2.8,2.5 2.2,4.4c-0.1,0.5 -0.4,1.0 -0.8,1.4h6.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-133c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h11.2c-1.0,-0.5 -1.8,-1.4 -2.0,-2.6zM143.4,146.3c-0.1,0.0 -0.3,0.1 -0.5,0.2h1.3z\"/><circle cx=\"57\" cy=\"130\" r=\"10.5\"/>","c-standing-quad-stretch":"<path d=\"M95,67.2c-1.4,0.7 -5.2,5.8 -8.8,11.7c-10.1,16.8 -15.0,23.2 -16.6,21.9c-1.9,-1.6 -5.8,-0.7 -6.2,1.3c-0.1,0.9 0.9,3.2 2.5,5.0c1.6,1.8 4.6,8.0 6.8,14.0c4.4,12.1 7.1,15.6 11.9,15.6c3.9,0 7.2,-3.0 11.7,-10.9l3.2,-5.6l1.2,19.9c1.0,16.9 1.4,20.1 2.9,21.2c2.2,1.6 3.5,1.6 5.7,0c2.4,-1.8 5.6,-52.6 3.6,-58.5c-1.0,-3.2 -0.9,-4.7 0.5,-10.2c0.9,-3.5 1.8,-6.5 2.0,-6.7c0.1,-0.1 1.9,0.1 3.9,0.8c5.2,1.7 9.6,0.5 14.9,-4.1c4.9,-4.3 5.6,-7.1 2.2,-9.2c-1.4,-0.8 -2.8,-0.5 -6.7,1.6c-2.7,1.5 -5.1,2.7 -5.4,2.7c-0.2,0 -3.0,-2.1 -6.2,-4.8c-3.2,-2.6 -7.1,-5.1 -8.8,-5.6c-5.8,-1.4 -11.9,-1.6 -14.4,-0.3M85.7,97.6l-8.7,10.6l3.2,5.8c1.7,3.2 3.4,5.8 3.7,5.8c0.2,0.0 2.2,-3.6 4.3,-8c2.1,-4.4 4.9,-8.9 6.3,-9.9c2.4,-1.9 2.4,-2.0 1.2,-8.4c-0.6,-3.5 -1.3,-6.5 -1.3,-6.5c-0.0,0 -4.0,4.7 -8.8,10.6\"/><circle cx=\"105\" cy=\"51.5\" r=\"10.5\"/>","c-upper-back-hug":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.3,-1.0 3.0,-1.3 4.6,-0.8c1.7,0.5 3.1,1.9 3.5,3.8c0.2,1.1 0.1,2.2 -0.3,3.2l4.2,16.5c0.4,1.4 0.1,3.1 -1.0,4.3c-1.6,1.7 -4.4,1.9 -6.2,0.2l-10,-8.9l-1.2,1.0l9.8,8.8c-0.0,0.7 -0.0,1.4 -0.0,2.0c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-0.6 0.0,-1.3 -0.0,-2.0l3.6,-3.2c1.1,-1.0 1.8,-2.4 2.0,-3.9l-7.0,6.2c-1.8,1.6 -4.6,1.5 -6.2,-0.2c-1.1,-1.2 -1.4,-2.9 -1.0,-4.3l4.5,-17.6c0.5,-2.0 2.5,-3.3 4.6,-2.8c2.0,0.4 3.3,2.4 2.9,4.5l-0.7,4.0l1.9,-1.9l0.3,-1.8c0.5,-2.9 -1.3,-5.7 -4.2,-6.3c-2.1,-0.4 -4.2,0.3 -5.5,2.0c0.4,-1.7 1.7,-3.0 3.5,-3.5c1.6,-0.4 3.3,-0.1 4.6,0.8c1.6,-0.6 3.4,-0.9 5.2,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","c-wall-pec-stretch":"<path d=\"M107.1,69.5c0.1,0.0 0.2,0.1 0.3,0.2c1.6,0.3 2.9,1.4 3.6,2.9l8.8,19.4c0.1,0.3 0.2,0.6 0.3,1c0.1,0.5 0.1,1.2 0.0,1.7l-1.5,9.8c-0.3,2.0 -2.1,3.4 -4.2,3.2c-2.0,-0.2 -3.5,-1.9 -3.5,-4.0l0.3,-8.8l-3.9,-7.4c-3.1,5.3 -6.9,11.8 -9.2,18.0c-0.0,0.1 -0.1,0.3 -0.1,0.4l9.6,23.8c0.2,0.6 0.3,1.3 0.3,2.0l0.7,22.1l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.6l-3.2,-27.2c-0.1,-0.9 0.0,-1.9 0.3,-2.8c0.2,-1.0 0.6,-2.1 1.4,-3.2c3.8,-6.3 6.8,-14.4 9.2,-20.4l-13.5,0.0c-0.0,0 -0.0,0 -0.0,0c-0.0,0 -0.0,0 -0.1,0l-23.9,-0.6c-0.1,0 -0.2,-0.0 -0.4,-0.0v73.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v34.1c0.1,-0.0 0.2,-0.0 0.4,-0.0l23.9,-0.6l23.3,-1.3c1.3,-0.0 2.6,0.3 3.6,1.2c0.1,0.0 0.2,0.1 0.3,0.1zM96.1,131.6c0,0.0 0,0.0 0,0.0c0.0,0.3 0,0.7 -0.0,1.0l-2.7,21.5l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3.0,-24.0l-1.8,-4.0z\"/><circle cx=\"107\" cy=\"51\" r=\"10.5\"/>","c-wrist-flexor-stretch":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.2,-1.0 2.9,-1.3 4.6,-0.9l15.8,4.4l9.6,0.2l1.4,-0.4c1.3,-0.4 2.7,-0.1 3.7,0.6l1.5,0.0l1.4,-8.6c0.3,-1.9 2.2,-3.2 4.1,-2.9c1.9,0.3 3.3,2.1 3.0,4.1l-1.7,10.6c0.0,0.2 0.0,0.4 0.0,0.7c0,2.1 -1.6,3.8 -3.7,3.9l-9.6,0.2l-22.6,8.9c-1.3,0.5 -2.9,0.5 -4.2,-0.3l-15.8,-10c0.4,1.4 1.4,2.7 2.7,3.6l12.0,7.6c0.4,0.3 0.9,0.5 1.4,0.7c-0.2,2.5 -0.4,5.1 -0.3,7.6c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.5 -2.0,-21.7l-0.4,-0.2c-1.5,-1 -2.5,-2.7 -2.3,-4.6c0.1,-1.8 1.2,-3.5 2.9,-4.3c1.6,-0.8 3.6,-0.6 5.2,0.4l0.2,0.1c1.6,-0.6 3.4,-0.9 5.1,-0.9zM102.7,73.6c-1.3,-0.9 -2.8,-1.3 -4.4,-1.1l5.5,3.9c-0.1,-0.2 -0.2,-0.5 -0.3,-0.8c-0.1,-0.5 -0.2,-1.0 -0.2,-1.5zM111.7,81.9l3.7,-1.3l-7.8,-1.5z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-90-90-hip-switch":"<path d=\"M104.3,111.2c1.7,0.5 3.3,1.3 4.7,2.3c0.2,-0.1 0.5,-0.1 0.8,-0.2c1.8,-0.4 3.7,0.2 5,1.6l12.4,14.0c0.0,0.0 0.1,0.1 0.2,0.2c0.1,0.1 0.2,0.2 0.2,0.4l11.4,19.3c1.0,1.8 0.5,4.1 -1.2,5.3c-1.7,1.1 -4.1,0.6 -5.3,-1.1l-1.0,-1.5l-8.5,10.8c-0.3,0.4 -0.7,0.7 -1.1,0.9h21.9c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-96c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h57.7c-0.1,-0.2 -0.2,-0.5 -0.2,-0.8c-0.3,-1.9 0.8,-3.7 2.7,-4.1l9.1,-2.0l1.6,-2.8l-20.1,0.7c-1.3,0.0 -2.7,-0.3 -3.8,-1.1c-0.9,-0.0 -1.8,-0.1 -2.7,-0.4c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-0.2,0.0 -0.5,0.0 -0.7,0.0l-11.3,-0.6l-0.8,3.8c-0.4,2.0 -2.4,3.3 -4.5,2.9c-2.0,-0.3 -3.4,-2.3 -3.1,-4.4l0.4,-2.8l-0.9,-0.0l-0.6,6.7c-0.0,0.4 -0.1,0.8 -0.2,1.2c-0.5,1.3 -1.8,2.3 -3.2,2.5l-13.0,1.5c-1.9,0.2 -3.6,-1.1 -3.9,-3.0c-0.2,-1.9 0.9,-3.7 2.8,-4.0l9.2,-1.7l-0.7,-8.2c-0.1,-1.9 0.7,-3.8 2.4,-4.9c0.8,-0.5 1.8,-0.8 2.8,-0.7l7.2,-0.0l1.2,-7.4c0.1,-0.9 0.5,-1.7 1.2,-2.4l17.3,-19.6c1.2,-1.4 3.1,-2.0 4.9,-1.6c1.2,0.2 2.3,1.0 3.1,2.0c1.7,-0.1 3.5,0.0 5.2,0.5zM104.3,142.4l21.4,0.3l-5.2,-7.8l-9.3,-9.2c-1.8,4.5 -4.8,10.7 -6.8,16.7zM87.1,139.6c1.2,-4.3 2.1,-9.1 2.7,-13.4l-8.8,9.0l-0.9,4.4z\"/><circle cx=\"106\" cy=\"93\" r=\"10.5\"/>","w-ankle-rocks":"<path d=\"M91,97.1c1.2,-2.1 3.2,-3.3 5.3,-3.6c0.6,-0.2 1.2,-0.4 1.9,-0.4c1.4,-0.0 2.8,0.5 3.9,1.5c0.1,0.0 0.2,0.1 0.3,0.2c0.1,0.0 0.2,0.1 0.3,0.2c0.8,0.2 1.6,0.7 2.2,1.3l14.0,14.5c0.0,0.0 0.1,0.1 0.1,0.1l6.5,7.3c1.3,1.5 1.3,3.8 -0.1,5.3c-1.4,1.4 -3.8,1.5 -5.3,0.1l-0.2,-0.1c0.0,0.6 -0.0,1.4 -0.3,2.0l-7.4,20.2l6.3,1.4c1.8,0.4 3.0,2.1 2.7,4.0h16.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-104c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l1.4,0c-0.3,-0.4 -0.6,-0.9 -0.8,-1.4c-0.5,-1.8 0.4,-3.8 2.2,-4.4l9.7,-3.4c0.1,-0.0 0.2,-0.0 0.3,-0.1l21.6,-5.5l12.5,-21.0c0.3,-1 0.8,-2.0 1.6,-3c3.8,-4.5 6.5,-12.6 8.1,-15.3zM103.0,147.9l5.3,-19.5l-19.7,-2.5c-0.0,0 -0.0,-0.0 -0.1,-0.0l-12.2,18c-0.2,0.3 -0.4,0.6 -0.7,0.8c-0.8,0.8 -1.8,1.3 -2.9,1.4l-23.8,3.8l-6.0,1.5l61.0,0c-0.7,-0.9 -1.0,-2.2 -0.7,-3.5zM98.8,115.5l6.6,1.2c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1l-3.5,-5.0c-0.9,1.2 -1.9,2.6 -2.9,4.0z\"/><circle cx=\"105\" cy=\"77\" r=\"10.5\"/>","w-band-dislocate":"<path d=\"M52 40Q100.0 28 148 40\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.5\" stroke-linecap=\"round\"/><path d=\"M95.3 77.0 L77.0 57.3 L71.0 62.7 L88.7 83.0Z\"/><circle cx=\"92\" cy=\"80\" r=\"4.5\"/><circle cx=\"74\" cy=\"60\" r=\"4\"/><path d=\"M76.9 57.2 L58.5 38.6 L53.5 43.4 L71.1 62.8Z\"/><circle cx=\"74\" cy=\"60\" r=\"4\"/><circle cx=\"56\" cy=\"41\" r=\"3.5\"/><path d=\"M111.3 83.0 L129.0 62.7 L123.0 57.3 L104.7 77.0Z\"/><circle cx=\"108\" cy=\"80\" r=\"4.5\"/><circle cx=\"126\" cy=\"60\" r=\"4\"/><path d=\"M128.9 62.8 L146.5 43.4 L141.5 38.6 L123.1 57.2Z\"/><circle cx=\"126\" cy=\"60\" r=\"4\"/><circle cx=\"144\" cy=\"41\" r=\"3.5\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/><path d=\"M70 166L130 166\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/>","w-band-pull-apart":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.2,-0.9 2.7,-1.3 4.2,-1l21.1,4.5l21.6,1.5c2.1,0.1 3.7,1.9 3.6,4.0c-0.0,2.0 -1.8,3.7 -3.8,3.7v1.1c-14.4,6.6 -28.8,10.5 -43.2,11.6c-0.1,1.6 -0.1,3.1 -0.1,4.7c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-1.5 -0.0,-3.1 -0.1,-4.7c-14.4,-1.1 -28.8,-5.0 -43.2,-11.6l0,-1.1c-2.0,0 -3.8,-1.6 -3.8,-3.7c-0.1,-2.1 1.5,-3.9 3.6,-4.0l21.6,-1.5l21.1,-4.5c1.5,-0.3 3.0,0.0 4.2,1c1.6,-0.6 3.4,-0.9 5.2,-0.9zM130.0,82.5c-0.1,0 -0.3,-0.0 -0.4,-0.0c-0.1,-0.0 -0.2,-0.0 -0.3,-0.0l-18.5,-2.8c-0.3,3.2 -1.0,7.5 -1.5,12.0c12.1,-0.9 24.2,-3.9 36.4,-8.8zM89.3,79.5l-18.5,2.8c-0.1,0.0 -0.2,0.0 -0.3,0.0c-0.1,0.0 -0.3,0.0 -0.4,0.0l-15.5,0.2c12.1,4.9 24.2,7.8 36.4,8.8c-0.4,-4.5 -1.2,-8.8 -1.5,-12.0z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-bodyweight-squat":"<path d=\"M106.2,73.1c1.7,0.4 3.4,1.2 4.7,2.2c1.2,-0.5 2.6,-0.5 3.9,-0.0l13.5,5.4l9.7,3.5c1.9,0.7 3,2.8 2.4,4.7c-0.5,1.9 -2.6,3.1 -4.6,2.6l-10.1,-2.4c-0.0,-0.0 -0.1,-0.0 -0.2,-0.0l-11.6,-3.5c-2.0,6.3 -6.2,15.9 -8.8,25.3l23.4,-0.3c1.5,-0.1 3.1,0.5 4.2,1.7c1.2,1.4 1.6,3.4 1.0,5.2l-8.8,25.0l9.3,3.9c1.7,0.7 2.6,2.8 1.9,4.6c-0.7,1.8 -2.7,2.7 -4.5,2.1l-12.9,-4.5c-0.0,-0.0 -0.0,-0.0 -0.0,-0.0c-1.6,-0.5 -2.7,-2 -2.8,-3.6c-0.0,-0.4 0.0,-0.9 0.1,-1.4l5.9,-22.1l-22.0,1.5c-1.4,0.1 -2.7,-0.3 -3.8,-1.0c-0.9,0.0 -1.8,-0.1 -2.7,-0.3c-0.8,-0.2 -1.7,-0.5 -2.5,-1.0l-18.8,1.8l3.8,21.6c0.0,0.0 0.0,0.1 0.0,0.2c0.2,1.9 -0.9,3.7 -2.7,4.3l-10.9,4.4c-1.7,0.7 -3.8,-0.0 -4.6,-1.8c-0.8,-1.7 -0.0,-3.8 1.6,-4.7l7.8,-3.9l-6.2,-23.3c-0.0,-0.2 -0.1,-0.5 -0.1,-0.8c-0.3,-2.7 1.5,-5.3 4.3,-5.8l22.7,-3.7c2.0,-7.3 3.2,-15.6 4.2,-22.3l-4.2,3.6c-0.2,0.2 -0.5,0.4 -0.9,0.6l-6.1,3.4c-1.7,0.9 -4.0,0.4 -5.1,-1.2c-1.1,-1.6 -0.7,-3.9 0.8,-5.2l5.4,-4.3l11.2,-11.4c1.3,-1.3 3.2,-1.8 5.1,-1.3c1.1,0.3 2.0,0.9 2.7,1.8c1.7,-0.2 3.5,-0.0 5.2,0.3z\"/><circle cx=\"110\" cy=\"55\" r=\"10.5\"/>","w-cat-cow":"<path d=\"M128.7,85.6c2.7,0.8 4.9,2.5 6.3,4.5c1.4,1.0 2.2,2.8 2.0,4.6l-0.0,0.8c0,0.0 0.0,0.1 0.0,0.1c0,0.1 0,0.2 0,0.3l9.1,21.9c0.1,0.2 0.1,0.4 0.2,0.6c0.1,0.4 0.1,0.8 0.1,1.3l0.4,22.8c0.0,0.9 -0.3,1.8 -0.9,2.5h14.0c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-125c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l24.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.7,-4.3l21.4,-11.4l-0.6,-23.8c-0.0,-0.1 -0.0,-0.3 -0.0,-0.5l-0.0,-1.3c0,-0.0 0,-0.0 0,-0.1c0,-0.0 0,-0.0 0,-0.1l-0.0,-1.5c-0.0,-2.1 1.0,-4.2 2.9,-5.3c0.0,-0.0 0.1,-0.0 0.2,-0.1c1.3,-1.3 3.2,-2.2 5.6,-2.6c10.9,-4.0 24.2,-4.9 30.9,-1.7zM139.1,143.2l-1.5,-22.1l-2.6,-5.4l-0.4,4.5l-0.5,22.8c-0.0,0.9 -0.3,1.7 -0.8,2.4h7c-0.5,-0.6 -0.8,-1.3 -0.9,-2.2zM126.1,143.1l-0.6,-22.9c0,-0.0 0,-0.0 0,-0.0c0,-0.1 0,-0.3 0.0,-0.4l0.9,-17.7c-6.2,-2.2 -15.6,-3.7 -24.2,-0.7l7.7,23.2c0.8,2.6 -0.4,5.5 -3.0,6.5l-25.0,11.7c-0.0,0.0 -0.1,0.0 -0.1,0.0l-6.3,2.7h51.7c-0.5,-0.6 -0.8,-1.4 -0.8,-2.4zM68.7,144.6c-0.2,-0.5 -0.4,-1.1 -0.3,-1.7l-7.2,2.5c-0.1,0.0 -0.2,0.0 -0.3,0.1h8.5c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8z\"/><circle cx=\"151\" cy=\"91\" r=\"10.5\"/>","w-cossack-squat":"<path d=\"M92.3,84.1c1.7,0.4 3.3,1.3 4.7,2.3c1.4,-0.6 3.0,-0.5 4.4,0.2l8.8,4.8l14.0,1.5c2.0,0.2 3.6,2.0 3.4,4.1c-0.1,2.0 -1.9,3.7 -4,3.6l-14.8,-0.4c-0.5,0 -1.1,-0.1 -1.7,-0.3l-7.4,-3.0c-1.9,5.3 -5.9,13.5 -8.0,21.1l21.7,12.1l24.1,12.8l9.5,3.3c1.8,0.6 2.8,2.5 2.2,4.4c-0.5,1.8 -2.4,2.9 -4.3,2.4l-10.0,-2.5c-0.1,-0.0 -0.2,-0.0 -0.4,-0.1c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1l-25.3,-10.8c-0.1,-0.0 -0.2,-0.0 -0.3,-0.1l-24.7,-11.9c-0.3,-0.1 -0.6,-0.3 -0.9,-0.5c-0.9,-0.0 -1.8,-0.1 -2.7,-0.3c-0.8,-0.2 -1.7,-0.6 -2.5,-1.1c-0.2,0.0 -0.4,0.0 -0.6,0.0l-12.5,-0.3l-2.5,21.9c-0.0,0.1 -0.0,0.3 -0.0,0.5c-0.1,0.5 -0.3,1.0 -0.6,1.4c-0.5,0.8 -1.4,1.3 -2.3,1.6l-11.9,3.5c-1.8,0.5 -3.8,-0.4 -4.4,-2.3c-0.6,-1.8 0.3,-3.8 2.1,-4.5l9.3,-3.4l0.7,-24.0c0,0 0,-0.0 0,-0.0c-0.0,-2.4 1.6,-4.5 3.9,-5.1c0.3,-0.1 0.7,-0.1 1.1,-0.1l15.2,-0.9c1.5,-5.2 2.4,-11.2 3.1,-16.2l-3.2,2.8c-0.9,0.8 -2.1,1.1 -3.3,1.0l-13.7,-0.5c-2.0,-0.0 -3.7,-1.8 -3.7,-3.9c0,-2.0 1.6,-3.8 3.7,-3.9l12.1,-0.5l9.2,-9.4c1.3,-1.3 3.2,-1.8 5.1,-1.3c1.1,0.3 2.1,1.0 2.7,1.9c1.7,-0.1 3.5,-0.0 5.2,0.4z\"/><circle cx=\"92\" cy=\"67\" r=\"10.5\"/>","w-cross-body-arm-swing":"<path d=\"M99.1,69.0c-0.1,0.0 -0.2,0.1 -0.3,0.2l6.8,0.3c0.2,-0.1 0.4,-0.2 0.6,-0.3c1.7,-0.7 3.7,-0.5 5.2,0.6l0.1,0.0l9.6,0.5c0.1,0.0 0.1,0.0 0.2,0.0l24.8,2.5c2.1,0.2 3.6,2.0 3.4,4.1c-0.1,2.1 -1.9,3.7 -4.1,3.5l-21.3,-1.1l5.0,3.8l23.5,0.5c2.1,0.0 3.8,1.7 3.8,3.9c0,2.1 -1.6,3.8 -3.8,3.9l-24.9,0.6c-0.0,0 -0.1,0 -0.2,0c-0.8,-0.0 -1.6,-0.2 -2.3,-0.7l-15.0,-10.1c-0.6,5.2 -1.8,12.4 -1.7,18.8c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.1,-7.6 -1.7,-16.6 -2.0,-21.8c-0.9,-0.4 -1.6,-1.2 -2.1,-2.1c-0.8,-1.6 -0.8,-3.6 0.1,-5.2c1,-1.5 2.7,-2.4 4.6,-2.3l5.8,0.3c0.4,-0.0 0.9,-0.1 1.4,-0.1zM98.4,79.2c1.1,1.0 2.6,1.6 4.2,1.6l6.8,0.0l-2.4,-1.6z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-dead-hang":"<path d=\"M50 30L150 30\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M96.2 78.4 L86.7 54.6 L79.3 57.4 L87.8 81.6Z\"/><circle cx=\"92\" cy=\"80\" r=\"4.5\"/><circle cx=\"83\" cy=\"56\" r=\"4\"/><path d=\"M86.7 54.5 L77.3 31.7 L70.7 34.3 L79.3 57.5Z\"/><circle cx=\"83\" cy=\"56\" r=\"4\"/><circle cx=\"74\" cy=\"33\" r=\"3.5\"/><path d=\"M112.2 81.6 L120.7 57.4 L113.3 54.6 L103.8 78.4Z\"/><circle cx=\"108\" cy=\"80\" r=\"4.5\"/><circle cx=\"117\" cy=\"56\" r=\"4\"/><path d=\"M120.7 57.5 L129.3 34.3 L122.7 31.7 L113.3 54.5Z\"/><circle cx=\"117\" cy=\"56\" r=\"4\"/><circle cx=\"126\" cy=\"33\" r=\"3.5\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/><path d=\"M90.5 80.0 L93.0 112.0 L107.0 112.0 L109.5 80.0Z\"/><circle cx=\"100\" cy=\"80\" r=\"9.5\"/><circle cx=\"100\" cy=\"112\" r=\"7\"/><path d=\"M89.0 112.9 L89.5 136.9 L99.5 137.1 L101.0 113.1Z\"/><circle cx=\"95\" cy=\"113\" r=\"6\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><path d=\"M89.5 136.9 L90.0 160.9 L98.0 161.1 L99.5 137.1Z\"/><circle cx=\"94.5\" cy=\"137\" r=\"5\"/><circle cx=\"94\" cy=\"161\" r=\"4\"/><path d=\"M99.0 113.1 L100.5 137.1 L110.5 136.9 L111.0 112.9Z\"/><circle cx=\"105\" cy=\"113\" r=\"6\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><path d=\"M100.5 137.1 L102.0 161.1 L110.0 160.9 L110.5 136.9Z\"/><circle cx=\"105.5\" cy=\"137\" r=\"5\"/><circle cx=\"106\" cy=\"161\" r=\"4\"/>","w-face-pull-light":"<path d=\"M79.1,76.4c0.1,-2.5 1.3,-4.4 3.1,-5.6c0.6,-0.8 1.4,-1.4 2.4,-1.7l14.7,-4.8l-5.1,-2.6c-0.7,-0.3 -1.3,-0.9 -1.6,-1.6c1.6,-1.5 2.7,-3.5 3.3,-5.7c0.5,-0.0 1.0,0.0 1.6,0.3l0.4,0.1c1.2,-1.6 3.5,-1.9 5.2,-0.8l1.6,1.1l42.5,-5.1c0.5,-1.5 1.9,-2.6 3.6,-2.6c2.1,0 3.8,1.7 3.8,3.8c0,1.1 -0.5,2.1 -1.3,2.8l0,97.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5l0,-97.1c-0.2,-0.2 -0.5,-0.5 -0.7,-0.8l-38.8,4.6l9.4,6.4c1.0,0.6 1.8,1.6 2.1,2.8c0.5,2.3 -0.9,4.7 -3.2,5.3l-20.6,5.3c-0.3,5.1 -2.9,16.0 -2.5,24.8c0.0,0.5 0.0,1.1 0.0,1.6l13.5,25.3c0.3,0.7 0.6,1.4 0.6,2.3l0.7,22.3l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.2l-7.2,-26.1c-0.1,-0.4 -0.2,-0.9 -0.2,-1.4c-0.2,-1.0 -0.2,-2.2 0.1,-3.5c1.5,-8.7 0.3,-20 0.7,-25.0zM96.0,130.9c0.0,0.0 0.0,0.0 0.0,0.1c0.1,0.5 0.1,1.0 0.0,1.6l-2.7,21.7l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3,-23.7l-2,-3.3z\"/><circle cx=\"84\" cy=\"51\" r=\"10.5\"/>","w-glute-bridge":"<path d=\"M24 159L176 159\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"145\" r=\"10.5\"/><path d=\"M64.4 155.3 L104.6 129.0 L97.4 117.0 L55.6 140.7Z\"/><circle cx=\"60\" cy=\"148\" r=\"8.5\"/><circle cx=\"101\" cy=\"123\" r=\"7\"/><path d=\"M104.2 128.1 L130.7 110.2 L125.3 101.8 L97.8 117.9Z\"/><circle cx=\"101\" cy=\"123\" r=\"6\"/><circle cx=\"128\" cy=\"106\" r=\"5\"/><path d=\"M123.0 106.2 L126.0 148.2 L134.0 147.8 L133.0 105.8Z\"/><circle cx=\"128\" cy=\"106\" r=\"5\"/><circle cx=\"130\" cy=\"148\" r=\"4\"/><path d=\"M128.0 155.5 L142.0 155.5 L142.0 148.5 L128.0 148.5Z\"/><circle cx=\"128\" cy=\"152\" r=\"3.5\"/><circle cx=\"142\" cy=\"152\" r=\"3.5\"/><path d=\"M63.9 151.5 L97.9 152.0 L98.1 146.0 L64.1 144.5Z\"/><circle cx=\"64\" cy=\"148\" r=\"3.5\"/><circle cx=\"98\" cy=\"149\" r=\"3\"/>","w-hip-circles":"<path d=\"M100,69c1.8,0 3.5,0.3 5.1,0.9c0.9,-0.7 2.1,-1.1 3.3,-1.1c1.8,0.0 3.5,1.1 4.4,2.7l9.9,19.2c0.0,0.1 0.1,0.2 0.1,0.3c0.8,1.8 0.3,3.9 -1.1,5.2l-10.1,10.3c-0.2,0.2 -0.4,0.3 -0.6,0.5l3.0,24.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.0,-24.0c-0.2,-0.1 -0.4,-0.3 -0.6,-0.5l-10.1,-10.3c-1.4,-1.2 -2,-3.4 -1.1,-5.2c0.0,-0.1 0.1,-0.2 0.1,-0.3l9.9,-19.2c0.8,-1.6 2.5,-2.7 4.4,-2.7c1.2,-0.0 2.4,0.3 3.3,1.1c1.6,-0.6 3.3,-0.9 5.1,-0.9zM86.5,92.5l4.8,5.7c-0.1,-3.9 -0.6,-8.2 -1.1,-11.9zM113.5,92.5l-3.7,-6.1c-0.5,3.7 -1.0,7.9 -1.1,11.9zM122.3,99.4c0.4,-0.7 1.4,-1.0 2.1,-0.6l1.8,1.0c0.0,0.0 0.1,0.0 0.2,0.1l1.4,1.1c0.0,0.0 0.0,0.0 0.0,0.0c0.0,0.0 0.1,0.1 0.1,0.1l1,1.1c0.1,0.1 0.1,0.2 0.2,0.3l0.6,1.1c0.0,0.1 0.1,0.3 0.1,0.5l0.2,1.2c0.0,0.0 0.0,0.1 0.0,0.2c0,0.0 0,0.1 -0.0,0.2l-0.2,1.2c-0.0,0.1 -0.1,0.3 -0.1,0.5l-0.6,1.1c-0.0,0.1 -0.1,0.2 -0.2,0.3l-0.9,1.0l1.2,2.1l-4.1,-0.0l-0.8,0.4c-0.7,0.4 -1.6,0.1 -2.1,-0.5l-0.2,0l0.1,-0.2c-0.3,-0.7 -0.0,-1.6 0.6,-2.0l0.8,-0.4l2.0,-3.5l0.7,1.3l0.1,-0.2l0.4,-0.8l0.1,-0.6l-0.1,-0.6l-0.4,-0.8l-0.8,-0.9l-1.2,-0.9l-1.7,-0.9c-0.7,-0.4 -1.0,-1.4 -0.6,-2.1zM77.6,112.5c-0.4,0.7 -1.4,1.0 -2.1,0.6l-1.8,-1.0c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1l-1.4,-1.1c-0.0,-0.0 -0.0,-0.0 -0.0,-0.0c-0.0,-0.0 -0.1,-0.1 -0.1,-0.1l-1,-1.1c-0.1,-0.1 -0.1,-0.2 -0.2,-0.3l-0.6,-1.1c-0.0,-0.1 -0.1,-0.3 -0.1,-0.5l-0.2,-1.2c-0.0,-0.0 -0.0,-0.1 -0.0,-0.2c0,-0.0 0,-0.1 0.0,-0.2l0.2,-1.2c0.0,-0.1 0.1,-0.3 0.1,-0.5l0.6,-1.1c0.0,-0.1 0.1,-0.2 0.2,-0.3l0.9,-1.0l-1.2,-2.1l4.1,0.0l0.8,-0.4c0.7,-0.4 1.6,-0.1 2.1,0.5l0.2,0l-0.1,0.2c0.3,0.7 0.0,1.6 -0.6,2.0l-0.8,0.4l-2.0,3.5l-0.7,-1.3l-0.1,0.2l-0.4,0.8l-0.1,0.6l0.1,0.6l0.4,0.8l0.8,0.9l1.2,0.9l1.7,0.9c0.7,0.4 1.0,1.4 0.6,2.1z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-incline-push-up":"<path d=\"M123.4,84.5c2.2,-1.1 4.5,-1.0 6.5,-0.1c1.6,0.2 3.1,1.3 3.9,2.8c0.1,0.3 0.3,0.7 0.3,1.1c0.0,0.1 0.1,0.2 0.2,0.4c0.0,0.1 0.1,0.2 0.1,0.4c1.1,1.3 1.5,3.1 1.0,4.7l-3.4,12.0l16.8,10.7c1.1,0.7 1.8,2 1.8,3.2h15.1c1.6,0 3,1.3 3,3c0,1.6 -1.3,3 -3,3h-2.5v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2v-18h-17.9v18c0,1.2 -1.0,2.2 -2.2,2.2c-1.2,0 -2.2,-1.0 -2.2,-2.2v-18h-2.5c-1.6,0 -3,-1.3 -3,-3c0,-0.8 0.3,-1.6 0.9,-2.2l-15.6,-12.1c-0.2,-0.2 -0.5,-0.4 -0.7,-0.6c-0.2,-0.2 -0.4,-0.5 -0.6,-0.8c-4.3,1.9 -8.8,4.1 -12.8,6.5c-0.9,0.6 -1.7,1.0 -2.6,1.3l-21.3,16.1c-0.1,0.0 -0.2,0.1 -0.3,0.2l-24.5,15.9c-0.0,0.0 -0.1,0.1 -0.2,0.1c-0.2,0.1 -0.4,0.2 -0.7,0.3l-10.0,3.5c-1.8,0.6 -3.8,-0.2 -4.5,-2.0c-0.0,-0.1 -0.1,-0.3 -0.1,-0.5l-1.0,0.4c-1.7,0.7 -3.8,0.0 -4.7,-1.6c-0.8,-1.7 -0.2,-3.8 1.4,-4.7l9.5,-5.2l23.0,-17.7c0.0,-0.0 0.1,-0.1 0.2,-0.1l25.7,-18.1c0.1,-0.0 0.2,-0.1 0.3,-0.2c0.8,-0.7 1.8,-1.2 3.0,-1.6c10.6,-4.2 22.0,-12.0 28.2,-15.1zM28.5,155c0,-1.3 1.1,-2.5 2.5,-2.5h143c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-143c-1.3,0 -2.5,-1.1 -2.5,-2.5z\"/><circle cx=\"145\" cy=\"79\" r=\"10.5\"/>","w-jumping-jacks":"<path d=\"M100,69c1.79,0 3.58,0.33 5.17,0.95l19.47,-18.97l15.29,-19.4c1.31,-1.66 3.71,-1.97 5.4,-0.7c1.69,1.27 2.06,3.65 0.84,5.38l-14.51,20.35c-0.09,0.13 -0.2,0.26 -0.3,0.38c-0.02,0.03 -0.05,0.05 -0.07,0.08l-19.12,20.44c-0.42,0.44 -0.9,0.8 -1.43,1.07c-0.37,5.19 -2.22,14.16 -2.09,21.8c0.39,0.33 0.74,0.7 1.05,1.13l19.25,27.04l22.82,21.47l4.68,4.32c1.39,1.28 1.55,3.42 0.37,4.89c-1.18,1.48 -3.3,1.79 -4.86,0.71l-5.26,-3.63c-0.11,-0.07 -0.21,-0.15 -0.3,-0.23l-24.63,-20.03c-0.07,-0.06 -0.15,-0.12 -0.22,-0.18c-0.26,-0.23 -0.5,-0.49 -0.71,-0.77l-19.08,-24.28c-0.59,0.1 -1.19,0.16 -1.76,0.16c-0.57,0 -1.17,-0.05 -1.76,-0.16l-19.08,24.28c-0.21,0.28 -0.45,0.54 -0.71,0.77c-0.07,0.06 -0.14,0.12 -0.22,0.18l-24.63,20.03c-0.1,0.08 -0.2,0.16 -0.3,0.23l-5.26,3.63c-1.56,1.07 -3.68,0.76 -4.86,-0.71c-1.18,-1.48 -1.02,-3.61 0.37,-4.89l4.68,-4.32l22.82,-21.47l19.25,-27.04c0.3,-0.43 0.66,-0.8 1.05,-1.13c0.12,-7.64 -1.72,-16.61 -2.09,-21.8c-0.53,-0.27 -1.01,-0.63 -1.43,-1.07l-19.12,-20.44c-0.03,-0.03 -0.05,-0.05 -0.07,-0.08c-0.11,-0.12 -0.21,-0.25 -0.3,-0.38l-14.51,-20.35c-1.22,-1.72 -0.85,-4.11 0.84,-5.38c1.69,-1.27 4.08,-0.96 5.4,0.7l15.29,19.4l19.47,18.97c1.59,-0.62 3.38,-0.95 5.17,-0.95z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-leg-swing-front":"<path d=\"M102.3,69.0c1.7,0.1 3.5,0.5 5.1,1.2c1.0,-0.7 2.4,-1.0 3.7,-0.8c1.8,0.3 3.4,1.5 4.0,3.3l7.0,19.6c0.0,0.2 0.1,0.5 0.2,0.7c0.2,1.1 -0.0,2.4 -0.8,3.4l-6.4,8.6c-0.8,1.0 -2.1,1.6 -3.3,1.5l3.9,10.8l10.0,16.0l6.6,2.9c1.7,0.7 2.6,2.7 1.9,4.5c-0.6,1.8 -2.6,2.7 -4.4,2.1l-7.9,-2.5c-0.8,-0.2 -1.5,-0.6 -2.1,-1.4l-12.9,-16.2c-0.2,-0.3 -0.4,-0.7 -0.6,-1.0l-5.0,-10.4l-0.0,20.3c0,0.0 0,0.0 0,0.0c0,0.1 -0.0,0.2 -0.0,0.4l-2.1,24.9c-0.1,1.5 -1.1,2.8 -2.4,3.4l-8.0,3.5c-1.7,0.7 -3.8,0.0 -4.6,-1.6c-0.8,-1.7 -0.2,-3.8 1.4,-4.7l5.7,-3.2l-0.1,-22.4l-1.5,-27.1c-0.1,-2.0 0.8,-4 2.4,-5.1c0.5,-6.8 -0.3,-14.7 -0.6,-20.1l-13.6,4.5c-0.2,0.0 -0.4,0.1 -0.7,0.1c-0.5,0.0 -1.0,0.0 -1.5,-0.0l-22.8,-4.5c-0.2,-0.0 -0.5,-0.1 -0.7,-0.2v71.4c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,36.4c0.6,-0.2 1.3,-0.3 2.0,-0.2l21.8,3.2l16.2,-6.6c1.7,-0.7 3.7,-0.4 5.2,0.7c0.0,0.0 0.1,0.1 0.2,0.1c1.6,-0.5 3.4,-0.7 5.2,-0.6zM112.9,93.6l-2.2,-5.3c-0.7,3.8 -1.5,8.1 -1.7,12.1z\"/><circle cx=\"102\" cy=\"51\" r=\"10.5\"/>","w-leg-swing-side":"<path d=\"M98,69c1.8,0 3.6,0.3 5.2,0.9c1.0,-0.8 2.4,-1.2 3.8,-1.0c1.8,0.2 3.4,1.4 4.1,3.2l7.9,20.1c0.4,1.0 0.4,2.2 0.0,3.3l-3.2,9.0l16.1,7.6c0.2,0.1 0.5,0.2 0.7,0.4l20.8,13.6l7.3,2.2c1.8,0.5 2.9,2.4 2.4,4.3c-0.4,1.8 -2.3,3.0 -4.1,2.6l-8.0,-1.5c-0.2,-0.0 -0.5,-0.1 -0.7,-0.2c-0.1,-0.0 -0.2,-0.1 -0.3,-0.1l-22.3,-11.8l-27.0,-11.0c-0.5,0.1 -1.0,0.2 -1.5,0.3l0,21.0c0,0.1 -0.0,0.3 -0.0,0.5l-2.1,24.7c-0.0,0.2 -0.0,0.5 -0.1,0.8c-0.3,1.1 -1.1,2.0 -2.1,2.5l-7.1,3.5c-1.7,0.8 -3.7,0.2 -4.7,-1.4c-0.9,-1.6 -0.4,-3.7 1.1,-4.8l4.8,-3.1l-0.1,-22.6l-1.5,-26.8c-0.1,-1.9 0.6,-3.7 2.1,-4.9c0.1,-6.9 -1.4,-15.0 -1.9,-20.3l-13.9,4.2c-0.7,0.2 -1.6,0.3 -2.4,0.1l-20.8,-4.5c-0.2,-0.0 -0.4,-0.1 -0.6,-0.2v71.4c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-115c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v36.4c0.6,-0.2 1.3,-0.3 2.1,-0.2l19.9,3.2l16.2,-6.1c1.7,-0.6 3.6,-0.3 5.0,0.7c1.6,-0.6 3.4,-0.9 5.2,-0.9zM106.6,100.1l2.0,0.9l1.5,-6.6l-2.7,-5.9c-0.4,3.7 -0.9,7.8 -0.8,11.6z\"/><circle cx=\"96\" cy=\"51\" r=\"10.5\"/>","w-light-curl":"<path d=\"M100,69c1.8,0 3.6,0.3 5.1,0.9c1.0,-0.8 2.4,-1.2 3.8,-1.0c1.8,0.2 3.4,1.4 4.1,3.2l6.4,16.1l2.8,-5.3c-0.5,-0.4 -0.9,-1.1 -0.9,-1.9v-10c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5l0,3.1h0.8c1.1,-1.0 2.8,-1.3 4.3,-0.6c0.3,0.1 0.6,0.3 0.8,0.6h2.8v-3.1c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v10c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-3.1h-1.7c-0.0,0.2 -0.1,0.5 -0.2,0.7l-10.3,22.0c-0.4,1.0 -1.2,1.9 -2.4,2.4c-2.2,0.9 -4.8,-0.0 -5.8,-2.2l-5.4,-12.0c-0.4,3.7 -0.8,7.8 -0.8,11.5c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-3.7 -0.3,-7.7 -0.8,-11.5l-5.4,12.0c-1.0,2.2 -3.6,3.2 -5.8,2.2c-1.1,-0.4 -1.9,-1.3 -2.4,-2.4l-10.3,-22.0c-0.1,-0.2 -0.2,-0.5 -0.2,-0.7h-1.7v3.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5v-10c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v3.1h2.8c0.2,-0.2 0.5,-0.4 0.8,-0.6c1.4,-0.7 3.2,-0.4 4.3,0.6h0.8v-3.1c0,-1.3 1.1,-2.5 2.5,-2.5c1.3,0 2.5,1.1 2.5,2.5v10c0,0.7 -0.3,1.4 -0.9,1.9l2.8,5.3l6.4,-16.1c0.6,-1.7 2.2,-2.9 4.1,-3.2c1.4,-0.1 2.8,0.2 3.8,1.0c1.6,-0.6 3.4,-0.9 5.1,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-light-lat-pulldown":"<path d=\"M84.3,74.0c0.1,-0.0 0.2,-0.0 0.4,-0.0c0.1,-0.0 0.2,-0.0 0.3,-0.1c1.7,-0.5 3.7,-0.1 5.0,1.1l0.4,0.4c0.7,0.5 1.4,1.1 1.9,1.8l7.2,6.8h8.5c0.9,-0.8 2.3,-1.2 3.6,-0.8c0.0,0.0 0.1,0.0 0.2,0.0l0,-43.5c-0.4,-0.4 -0.8,-1.1 -0.8,-1.8c0,-1.3 1.1,-2.5 2.5,-2.5h36c1.3,0 2.5,1.1 2.5,2.5l0,111.5h2.5c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-83c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5h16.7v-16.5h-11.7c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h25.2l-6.3,-1.7l-8.4,-1.0c-2.1,-0.2 -4.0,-1.6 -4.8,-3.7c-0.1,-0.3 -0.2,-0.6 -0.3,-1.0c-0.3,-0.9 -0.5,-2.1 -0.5,-3.4c-0.3,-7.7 -2.0,-16.3 -3.4,-23.3l-7.0,8.1c-0.4,0.5 -1.1,1.0 -1.8,1.3c-1.5,0.5 -3.3,0.2 -4.5,-0.8c-0.3,-0.2 -0.6,-0.6 -0.8,-0.9c-0.1,-0.2 -0.2,-0.4 -0.3,-0.7c-0.2,-0.5 -0.3,-1.1 -0.3,-1.7c0.0,-0.3 0.0,-0.7 0.1,-1.0l1.6,-6.9h-1.3c-1.6,0 -2.9,-1.3 -2.9,-2.9c0,-1.6 1.3,-2.9 2.9,-2.9l3.3,0c0.8,-0.7 2.0,-1.1 3.3,-0.9c0.7,0.1 1.3,0.4 1.9,0.9h0.4l6.2,-8.0c1.1,-1.4 2.8,-2.1 4.6,-1.9c0.1,-0.0 0.3,-0.0 0.4,-0.0zM147.5,40.5h-31.8v43.6h3.3c1.6,0 2.9,1.3 2.9,2.9c0,1.6 -1.3,2.9 -2.9,2.9l-4.6,0l-1.9,8.8c-0.1,0.8 -0.5,1.6 -1.1,2.2c-1.6,1.8 -4.4,1.9 -6.2,0.3l-10.1,-8.7c0.4,6.4 0.9,13.9 2.3,20.6l2.5,0.8l20.9,3.6c0.3,0.0 0.7,0.1 1.1,0.2c0.0,0.0 0.1,0.0 0.2,0.0c1.8,0.7 3.0,2.4 3.1,4.3l1.2,0.4c1.8,0.5 3.2,2.0 3.6,3.9l3.4,16.1l6.7,2.6c1.5,0.6 2.4,2.2 2.2,3.8h4.9zM127.5,149.1l-4.6,-1.3c-0.5,-0.1 -1.0,-0.4 -1.4,-0.7c-0.6,-0.5 -1.1,-1.2 -1.4,-2.1l-3.4,-13.9l-11.6,-3.2c0.6,0.5 0.9,1.3 0.9,2.2c0,1.6 -1.3,3 -3,3l-9.7,0v16.5h34.7c-0.1,-0.0 -0.3,-0.1 -0.4,-0.3z\"/><circle cx=\"84\" cy=\"57\" r=\"10.5\"/>","w-light-pushdown":"<path d=\"M81.9,75.8c0.3,-2.4 1.6,-4.3 3.4,-5.4c0.0,-0.0 0.0,-0.0 0.0,-0.0c1.2,-1.3 3.1,-2 4.9,-1.5c0.2,0.0 0.5,0.1 0.7,0.2c0.1,0.0 0.2,0.0 0.4,0.0c0.1,0.0 0.2,0.0 0.4,0.0c0.4,-0.0 0.8,-0.0 1.2,0c1.7,0.2 3.2,1.2 3.9,2.7c1.2,1.3 1.9,3 2.0,4.9l7.8,19.3c0.0,0.0 0.0,0.0 0.0,0.0l7.1,17.6l31.7,-71.5c-0.5,-0.6 -0.9,-1.5 -0.9,-2.5c0,-2.1 1.7,-3.8 3.8,-3.8c2.1,0 3.8,1.7 3.8,3.8c0,1.1 -0.5,2.1 -1.3,2.8v108.1c0,1.3 -1.1,2.5 -2.5,2.5c-1.3,0 -2.5,-1.1 -2.5,-2.5l0,-101.4l-30.4,68.5l0.1,0.3h4.8c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-5.0c-0.3,0.4 -0.8,0.8 -1.4,1.0c-1.6,0.7 -3.4,0.2 -4.5,-1.0h-1.0c-0.4,0.4 -0.9,0.8 -1.5,1.1c-0.7,0.2 -1.4,0.3 -2.2,0.1l2.4,4.8c0.3,0.6 0.5,1.4 0.5,2.1l0.7,22.3l6.3,2.4c1.7,0.7 2.7,2.6 2.1,4.4c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.1,-0.2 -2.1,-1.0 -2.6,-2.0c0.2,0.7 0.2,1.4 -0.0,2.2c-0.6,1.8 -2.5,2.8 -4.3,2.3l-8.9,-2.5c-1.8,-0.4 -3.1,-2.1 -3.1,-4.0l0.8,-24.3l-6.3,-26.3c-0.1,-0.5 -0.1,-1.1 -0.1,-1.6c-0.1,-1.0 -0.0,-2.2 0.3,-3.5c2.1,-8.6 1.6,-20.0 2.3,-25.1zM96.1,131.0c0.1,0.5 0.1,1.1 0.0,1.6l-2.7,21.6l5.8,2.2c0.8,0.3 1.4,0.9 1.8,1.6c-0.0,-0.2 -0.1,-0.5 -0.1,-0.7l-3.0,-23.8l-2.0,-3.5z\"/><circle cx=\"88\" cy=\"51\" r=\"10.5\"/>","w-push-up":"<path d=\"M129.18,117.16c2.44,-0.54 4.63,0.09 6.33,1.38c0.02,0.01 0.04,0.02 0.06,0.02c1.74,0.71 2.96,2.31 3.18,4.17c0.03,0.26 0.04,0.52 0.03,0.78c0.04,0.13 0.07,0.27 0.1,0.4c0.03,0.14 0.06,0.28 0.08,0.42c0.21,0.41 0.36,0.86 0.46,1.33c0.32,1.64 -0.17,3.33 -1.3,4.53c-0.91,1.75 -2.43,3.16 -4.57,3.8l-2.06,1.69l14.72,10.1c1.74,1.2 2.21,3.57 1.06,5.34c-1.15,1.77 -3.5,2.3 -5.31,1.2l-3.28,-2.02c-0.12,0.34 -0.29,0.67 -0.51,0.98c-1.24,1.71 -3.61,2.13 -5.36,0.94l-18.13,-12.36c-0.48,-0.29 -0.91,-0.66 -1.26,-1.13c-0.3,-0.39 -0.52,-0.82 -0.68,-1.26c-3.45,0.67 -6.92,1.47 -10.12,2.5c-1.1,0.44 -2.14,0.64 -3.1,0.65l-20.77,7.28c-0.08,0.03 -0.16,0.05 -0.23,0.08c-0.14,0.04 -0.29,0.08 -0.44,0.11l-24.18,5.41h103.1c1.38,0 2.5,1.12 2.5,2.5c0,1.38 -1.12,2.5 -2.5,2.5h-126c-1.38,0 -2.5,-1.12 -2.5,-2.5c0,-1.38 1.12,-2.5 2.5,-2.5h4.15c-1.2,-0.29 -2.22,-1.2 -2.6,-2.46c-0.55,-1.85 0.45,-3.8 2.27,-4.44l9.83,-3.42c0.05,-0.02 0.09,-0.03 0.14,-0.05l25.54,-8.06l25.23,-9.36c0.09,-0.03 0.19,-0.07 0.28,-0.1c0.94,-0.49 2.08,-0.81 3.41,-0.88c10.97,-1.41 23.52,-6.15 29.95,-7.58zM37.64,153.3l-0.76,0.19c-0.01,0 -0.03,0.01 -0.04,0.01h0.88c-0.03,-0.07 -0.06,-0.13 -0.09,-0.2z\"/><circle cx=\"150\" cy=\"114\" r=\"10.5\"/>","w-rowing-machine":"<path d=\"M77.6,80.1c0.1,-0.0 0.2,-0.0 0.4,-0.1c0.8,-0.4 1.7,-0.6 2.6,-0.6c1.1,0.0 2.2,0.4 3.1,1.2c1.9,0.8 3.5,2.5 4.2,4.9c0.8,3.1 1.6,8.4 2.8,14.1l2.4,0.3c1.6,0.2 2.8,1.4 3.2,2.8l1.4,0.0c1.1,0.0 2.0,0.5 2.7,1.3l61.5,6.5c0.3,-0.2 0.6,-0.3 1.0,-0.4c1.0,-0.1 1.9,0.3 2.5,1.1c0.4,0.3 0.6,0.9 0.5,1.5c-0.0,0.1 -0.0,0.2 -0.0,0.4l3.6,23.9c0.8,0.4 1.4,1.3 1.4,2.4c0,1.5 -1.2,2.7 -2.7,2.7h-123c-1.5,0 -2.7,-1.2 -2.7,-2.7c0,-1.5 1.2,-2.7 2.7,-2.7h50v-2.2h-21c-1.6,0 -3,-1.3 -3,-3c0,-1.6 1.3,-3 3,-3h24c1.6,0 3,1.3 3,3c0,1.3 -0.8,2.4 -2,2.8v2.4l65.2,0l-3.5,-22.8l-59.9,-6.3c-0.4,1.6 -2.0,2.8 -3.8,2.8l-4,-0.0c0.2,0.7 0.5,1.4 0.7,2.2c0.0,0.0 0.0,0.0 0.0,0.0l1.8,0.7l22.0,3.0l27.5,2.9l7.0,-3.9c1.6,-0.9 3.7,-0.3 4.8,1.2c0.8,1.4 0.6,3.1 -0.4,4.3c1.0,0.1 1.9,0.8 2.5,1.8c0.9,1.6 0.3,3.8 -1.2,4.8l-8.7,5.3c-0.5,0.3 -1.2,0.5 -1.9,0.5c-0.1,0.0 -0.2,0.0 -0.3,0l-28.9,-0.8c-0.1,0 -0.2,-0.0 -0.4,-0.0c-0.4,-0.0 -0.8,-0.1 -1.2,-0.2l-23.9,-7.8l-7.5,-0.6c-2.1,-0.1 -4.0,-1.5 -4.9,-3.5c-0.0,-0.1 -0.0,-0.2 -0.1,-0.3c-0.5,-0.9 -0.9,-2.0 -1.0,-3.4c-0.3,-2.1 -0.8,-4.3 -1.4,-6.5l-11.1,-0.1c-0.8,0.0 -1.6,-0.2 -2.4,-0.7c-1.7,-1.1 -2.4,-3.2 -1.9,-5.0l-1.9,-0.2c-1.1,-0.0 -2.2,-0.5 -3.0,-1.5c-1.6,-1.8 -1.5,-4.6 0.2,-6.2l15.9,-15.0c0.9,-0.9 2.1,-1.3 3.4,-1.4c0.1,-0.0 0.2,-0.0 0.4,-0.1z\"/><circle cx=\"75\" cy=\"63\" r=\"10.5\"/>","w-scapula-pull-up":"<path d=\"M100,78c1.5,0 3.1,0.2 4.6,0.7l6.2,-15c0.3,-0.6 0.6,-1.3 0.8,-2.0l3.1,-7.4c0,0 0,-0.0 0,-0.0l8.5,-21.3l-46.8,0l8.5,21.3c0,0 0,0.0 0,0.0l3.1,7.4c0.2,0.7 0.5,1.3 0.8,2.0l6.2,15c1.4,-0.4 3.0,-0.7 4.6,-0.7zM131.6,33.2l-8.4,24.1c-0.0,0.0 -0.0,0.1 -0.0,0.1l-9.9,27.2c-0.4,1.2 -1.3,2.2 -2.5,2.8c-0.3,5.1 -2.2,14.1 -2.0,21.8c1.3,1.1 2.1,2.7 2.1,4.5l0.4,24.8l1.6,17.0l3.2,2.3c1.5,1.0 1.9,3.1 1,4.7c-0.9,1.6 -3.0,2.2 -4.7,1.3l-5.0,-2.5c-1.1,-0.5 -2.0,-1.5 -2.3,-2.8l-4.1,-18.7c-0.0,-0.2 -0.0,-0.4 -0.1,-0.7l-0.8,-10.1l-0.8,10.1c-0.0,0.2 -0.0,0.4 -0.1,0.7l-3.5,16.1l2.5,1.8c1.5,1.0 1.9,3.1 1,4.7c-0.9,1.6 -3.0,2.2 -4.7,1.3l-5.0,-2.5c-1.5,-0.6 -2.5,-2.3 -2.4,-4.1l1.8,-18.9l0.4,-24.8c0.0,-1.7 0.8,-3.4 2.1,-4.5c0.1,-7.6 -1.7,-16.6 -2.0,-21.8c-1.1,-0.5 -2.0,-1.5 -2.5,-2.8l-9.9,-27.2c-0.0,-0.0 -0.0,-0.1 -0.0,-0.1l-8.4,-24.1c-0.0,-0.1 -0.0,-0.2 -0.1,-0.3h-17.2c-1.6,0 -2.9,-1.3 -2.9,-2.9c0,-1.6 1.3,-2.9 2.9,-2.9h98c1.6,0 2.9,1.3 2.9,2.9c0,1.6 -1.3,2.9 -2.9,2.9h-17.2c-0.0,0.1 -0.0,0.2 -0.1,0.3z\"/><circle cx=\"100\" cy=\"58\" r=\"10.5\"/>","w-scapula-push-up":"<path d=\"M126.1,96.8c2.3,-0.8 4.6,-0.5 6.4,0.5c0.8,0.1 1.5,0.5 2.2,1.1c0.9,0.8 1.5,2.0 1.7,3.3c0.0,0.1 0.1,0.2 0.1,0.3c0.0,0.1 0.1,0.2 0.1,0.4c0.3,0.5 0.6,1.0 0.7,1.7l4.7,19.4c0.0,0.0 0.0,0.1 0.0,0.2c0.0,0.3 0.1,0.7 0.1,1.0l0.4,21.7c0.0,2.1 -1.6,3.8 -3.7,3.9c-2.1,0.1 -3.9,-1.5 -4.0,-3.6l-1.5,-21.4l-1.2,-3.9l-0.8,3.5l0.3,21.4c0.0,2.1 -1.6,3.8 -3.7,3.9c-2.1,0.1 -3.9,-1.5 -4.0,-3.6l-1.5,-21.8c-0.0,-0.1 -0.0,-0.3 -0.0,-0.5c0.0,-0.2 0.0,-0.5 0.0,-0.7l1.3,-8.3c-6.5,1.9 -14.6,4.2 -21.4,7.4c-1.0,0.6 -2.0,0.9 -3.0,1.0l-20.9,10.2l-24.3,14.8c-0.0,0.0 -0.0,0.0 -0.1,0.0c-0.2,0.1 -0.5,0.2 -0.7,0.3l-4.6,1.6h102.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-119c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l3.1,0c-1.1,-0.2 -2.0,-1.0 -2.5,-2.1c-0.7,-1.7 0.1,-3.8 1.8,-4.6l9.4,-4.2l22.8,-16.6c0.2,-0.1 0.5,-0.3 0.8,-0.5l26.0,-13.3c0.0,-0.0 0.1,-0.0 0.1,-0.0c0.8,-0.6 1.9,-1.0 3.2,-1.3c10.8,-2.9 22.7,-9.4 29.0,-11.7zM38.6,151.3c-0.0,-0.1 -0.1,-0.2 -0.1,-0.4l-1.3,0.4c-0.1,0.0 -0.2,0.0 -0.3,0.1l1.8,0c-0.0,-0.0 -0.0,-0.1 -0.0,-0.1z\"/><circle cx=\"147\" cy=\"93\" r=\"10.5\"/>","w-shoulder-external-rotation":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c1.1,-0.8 2.5,-1.2 3.9,-1.0c1.8,0.2 3.4,1.5 4.0,3.3l7.9,21.3l23.9,0.5c2.1,0.0 3.8,1.7 3.8,3.9c0,2.1 -1.6,3.8 -3.8,3.9l-26.6,0.5c-1.9,0.1 -3.7,-0.8 -4.5,-2.7l-4.4,-10.4c-0.4,3.6 -0.8,7.4 -0.7,11.0c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-3.5 -0.3,-7.3 -0.7,-11.0l-4.2,10l-2.4,11.4c-0.4,2.0 -2.4,3.3 -4.4,3.0c-2.0,-0.3 -3.4,-2.2 -3.2,-4.3l1.3,-11.8c0.0,-0.4 0.1,-0.8 0.2,-1.2l8.9,-24.2c0.6,-1.7 2.2,-3.0 4.0,-3.3c1.4,-0.2 2.8,0.1 3.9,1.0c1.6,-0.6 3.4,-0.9 5.2,-0.9z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>","w-torso-twist":"<path d=\"M108.4,70.2c1.7,0.5 3.3,1.3 4.7,2.4c1.4,-0.5 3.1,-0.4 4.5,0.3l6.9,4.1c0.9,0.1 1.8,0.6 2.4,1.4l2.7,1.6l0.2,-6.4c0.0,-2.0 1.8,-3.7 3.9,-3.7c2.0,0 3.8,1.6 3.9,3.7l0.5,13.8c0.0,0.8 -0.1,1.7 -0.5,2.5c-1.1,2.1 -3.8,2.9 -6.0,1.8l-10.2,-5.3l-11.5,6.2c-1.4,0.7 -3.2,0.7 -4.5,-0.1c-0.6,-0.4 -1.2,-1.0 -1.5,-1.7l-8,-13.4c-0.2,1.5 0,3.1 0.8,4.5l5.7,9.5c0.4,0.9 1.2,1.8 2.1,2.4c1.8,1.1 4.1,1.2 6.0,0.3c-1.2,2.8 -2.3,5.7 -3.1,8.6c0.4,0.6 0.7,1.2 0.8,2.0l5.6,25.7c0.0,0.3 0.1,0.6 0.1,1.0l0.8,24.2l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.0,-24.4l-5.5,-19.6l-2.1,19.1c0,0.0 -0.0,0.0 -0.0,0.1l-3.1,24.8c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0,-0.0 0,-0.1 0.0,-0.1l1.6,-28.4c0.1,-2.1 1.4,-4.1 3.3,-5.0c0.0,-0.0 0.1,-0.0 0.2,-0.1c2.3,-7.2 3.1,-16.3 4.2,-21.5l-0.8,-1.3c-0.9,-1.6 -0.9,-3.6 -0.0,-5.2c0.9,-1.6 2.7,-2.6 4.6,-2.5c1.6,0.0 3.1,0.8 4.0,2.2c1.7,-0.1 3.5,0.0 5.2,0.5zM110.7,81.0l-2.6,-5.1c-0.7,-1.4 -1.9,-2.5 -3.3,-3.1l5.2,10.3l2.5,-1.1c-0.5,-0.2 -1.0,-0.6 -1.4,-1.1z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","w-walking-lunge":"<path d=\"M106.8,69.0c0.1,0.0 0.2,0.0 0.4,0.0c0.2,-0.0 0.4,-0.0 0.7,0c1.8,0.1 3.5,1.2 4.3,3l0.0,0.0c0.8,1.0 1.4,2.3 1.6,3.7l6.0,13.1c0.1,0.4 0.3,0.8 0.3,1.2c0.2,1.6 -0.4,3.2 -1.7,4.2l-10.1,7.6c-0.0,0.3 -0.1,0.7 -0.1,1.1l19.3,6.7c2.2,0.7 3.6,2.9 3.4,5.2l-1.0,25.0l9.3,4.2c1.7,0.8 2.5,2.8 1.8,4.6c-0.1,0.4 -0.4,0.8 -0.7,1.1h4.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-108c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.3 1.1,-2.5 2.5,-2.5l6.1,0c-1.0,-0.2 -2.0,-1.0 -2.4,-2.1c-0.7,-1.7 0.0,-3.8 1.8,-4.6l11.6,-5.3l22.3,-12.3l15.8,-21.3c0.0,-0.6 0.2,-1.2 0.4,-1.9c1.4,-5.0 2.2,-10.9 2.7,-16.1l-7.6,5.6l4.2,6.7c1.1,1.7 0.6,4.0 -1.0,5.2c-1.7,1.1 -4.0,0.8 -5.3,-0.8l-7.4,-9.6c-1.0,-1.3 -1.2,-3.0 -0.5,-4.5c0.3,-0.6 0.7,-1.2 1.3,-1.7l19.5,-15.8c0.5,-0.5 1.0,-1 1.6,-1.3l0.6,-0.5c1.4,-1.1 3.4,-1.4 5.1,-0.7c0.0,0.0 0.1,0.0 0.2,0.1c0.1,0.0 0.2,0.0 0.4,0.0zM124.8,146.8c-1.0,-0.3 -1.9,-1.0 -2.4,-2.0c-0.2,-0.4 -0.3,-0.8 -0.4,-1.3c-0.0,-0.2 -0.0,-0.4 -0.0,-0.6l-0.9,-23.9l-20.2,-5.7l-16.6,19.9c-0.1,0.1 -0.2,0.3 -0.4,0.4c-0.5,0.5 -1.1,0.8 -1.7,1.1l-24.2,10.8c-0.0,0.0 -0.0,0.0 -0.1,0.0c-0.0,0.0 -0.1,0.0 -0.2,0.0l-12.1,4.5c-0.1,0.0 -0.2,0.1 -0.4,0.1l89.5,0z\"/><circle cx=\"108\" cy=\"51\" r=\"10.5\"/>","w-world-greatest-stretch":"<path d=\"M114.6,107.0c-0.8,0.4 -1.9,1.0 -3.1,1.6l-1.1,2.1l4.4,0.0c0.2,0 0.4,0.0 0.7,0.0c2.4,0.2 4.3,2.3 4.5,4.8l3.4,24.4l8.6,3.5c1.7,0.7 2.6,2.7 2.0,4.5c-0.1,0.4 -0.4,0.9 -0.7,1.2h15.4c1.3,0 2.5,1.1 2.5,2.5c0,1.3 -1.1,2.5 -2.5,2.5h-123c-1.3,0 -2.5,-1.1 -2.5,-2.5c0,-1.2 0.9,-2.3 2.2,-2.4c-0.0,-0.1 -0.1,-0.2 -0.1,-0.3c-0.6,-1.8 0.3,-3.8 2.1,-4.4l8.4,-3.2l20.6,-13.5l21.3,-18.8c0.1,-0.1 0.3,-0.3 0.5,-0.4c0.7,-0.7 1.7,-1.3 3,-1.8c9.0,-4.0 18.6,-11.5 23.9,-14.5l-4.9,-13.6c-0.0,-0.2 -0.1,-0.5 -0.2,-0.7l-4.3,-22c-0.4,-2.0 0.8,-4.1 2.9,-4.5c2.0,-0.4 4.1,0.8 4.6,2.8l5.5,21.5l1.4,3.3c0,0.0 0,0.0 0,0.0c0,3.5 1.4,6.6 3.8,8.9l4.0,9.5c0.5,1.3 0.5,2.9 -0.1,4.2c-0.3,2.1 -1.5,4.0 -3.7,5.3zM118.9,146.9c-1.4,-0.3 -2.5,-1.5 -2.9,-3.0l-5.1,-22.5l-5.6,0.2l-2.3,21.8c-0.2,2.1 -2.1,3.6 -4.2,3.4c-2.1,-0.1 -3.6,-1.9 -3.5,-4.1l1.2,-20.8l-12.2,0.5c-1,0.0 -1.9,-0.1 -2.8,-0.5l-17.9,14.1c-0.0,0.0 -0.1,0.1 -0.2,0.1c-0.2,0.1 -0.5,0.3 -0.8,0.4l-22.3,11.8c-0.0,0.0 -0.1,0.0 -0.1,0.0c-0.2,0.1 -0.4,0.1 -0.6,0.2l-2.1,0.6h90.0z\"/><circle cx=\"123\" cy=\"79\" r=\"10.5\"/>","w-wrist-circles":"<path d=\"M100,69c1.8,0 3.6,0.3 5.2,0.9c0.6,-0.4 1.3,-0.8 2.1,-1c1.8,-0.3 3.7,0.2 4.9,1.6l12.3,14.2l9,-6.9c1.6,-1.2 4.0,-1.0 5.3,0.5c1.3,1.6 1.1,4 -0.3,5.4l-11.3,10.2c-0.0,0.0 -0.1,0.1 -0.2,0.1c-1.6,1.5 -4.1,1.5 -5.8,0.2c-0.2,-0.1 -0.4,-0.3 -0.5,-0.5l-10.4,-10.7c-0.6,5.0 -1.6,11.4 -1.5,17.1c1.1,0.9 1.9,2.3 2.1,3.8l3.4,27.0c0.0,0.1 0.0,0.3 0.0,0.5l0.8,24.3l1.3,3.5c0.6,1.7 -0.1,3.6 -1.7,4.5c-1.6,0.8 -3.6,0.2 -4.6,-1.3l-2.3,-3.6c-0.3,-0.5 -0.5,-1.1 -0.6,-1.7l-3.1,-24.7l-3.8,-20.7l-3.8,20.7l-3.1,24.7c-0.0,0.6 -0.3,1.2 -0.6,1.7l-2.3,3.6c-0.9,1.5 -3,2.1 -4.6,1.3c-1.6,-0.8 -2.4,-2.7 -1.7,-4.5l1.3,-3.5l0.8,-24.3c0.0,-0.1 0.0,-0.3 0.0,-0.5l3.4,-27.0c0.1,-1.5 0.9,-2.9 2.1,-3.8c0.0,-5.6 -0.9,-12.0 -1.5,-17.1l-10.4,10.7c-0.1,0.1 -0.3,0.3 -0.5,0.5c-1.7,1.3 -4.1,1.2 -5.8,-0.2c-0.0,-0.0 -0.1,-0.1 -0.2,-0.1l-11.3,-10.2c-1.5,-1.4 -1.7,-3.7 -0.3,-5.4c1.3,-1.6 3.7,-1.8 5.3,-0.5l9,6.9l12.3,-14.2c1.2,-1.4 3.1,-2.0 4.9,-1.6c0.7,0.1 1.5,0.5 2.1,1c1.6,-0.6 3.4,-0.9 5.2,-0.9zM59.0,90.4c-0.3,0.8 -1.2,1.1 -2.1,0.8l-1.9,-0.8c-0.0,-0.0 -0.1,-0.0 -0.2,-0.1c-0.0,-0.0 -0.1,-0.0 -0.1,-0.1l-1.7,-1.5c-0.0,-0.0 -0.1,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1l-1.3,-2.0c-0.0,-0.0 -0.0,-0.1 -0.1,-0.1c-0.0,-0.0 -0.0,-0.1 -0.0,-0.2l-0.9,-2.5c-0.0,-0.1 -0.0,-0.2 -0.0,-0.3l-0.4,-2.7c-0.0,-0.1 -0.0,-0.2 -0.0,-0.3l0.0,-2.8c0,-0.1 0.0,-0.2 0.0,-0.3l0.6,-2.7c0.0,-0.0 0.0,-0.1 0.0,-0.2c0.0,-0.0 0.0,-0.0 0.0,-0.0l1.1,-2.3c0.0,-0.1 0.1,-0.2 0.2,-0.3l0.3,-0.4l-1.5,-2.1l4.1,-0.3l0.7,-0.5c0.6,-0.4 1.6,-0.3 2.1,0.2l0.2,-0.0l-0.1,0.2c0.4,0.7 0.2,1.6 -0.4,2.1l-0.7,0.5l-1.6,3.7l-0.7,-1.0l-0.7,1.6l-0.5,2.4l-0.0,2.5l0.4,2.4l0.8,2.2l1.1,1.7l1.4,1.2l1.7,0.7c0.8,0.3 1.1,1.2 0.8,2.1zM140.9,90.4c-0.3,-0.8 0.0,-1.7 0.8,-2.1l1.7,-0.7l1.4,-1.2l1.1,-1.7l0.8,-2.2l0.4,-2.4l-0.0,-2.5l-0.5,-2.4l-0.7,-1.6l-0.7,1.0l-1.6,-3.7l-0.7,-0.5c-0.6,-0.4 -0.8,-1.4 -0.4,-2.1l-0.1,-0.2l0.2,0.0c0.5,-0.6 1.4,-0.7 2.1,-0.2l0.7,0.5l4.1,0.3l-1.5,2.1l0.3,0.4c0.0,0.1 0.1,0.2 0.2,0.3l1.1,2.3c0.0,0.0 0.0,0.0 0.0,0.0c0.0,0.0 0.0,0.1 0.0,0.2l0.6,2.7c0.0,0.1 0.0,0.2 0.0,0.3l0.0,2.8c0,0.1 -0.0,0.2 -0.0,0.3l-0.4,2.7c-0.0,0.1 -0.0,0.2 -0.0,0.3l-0.9,2.5c-0.0,0.0 -0.0,0.1 -0.0,0.2c-0.0,0.0 -0.0,0.1 -0.1,0.1l-1.3,2.0c-0.0,0.0 -0.0,0.1 -0.1,0.1c-0.0,0.0 -0.1,0.1 -0.1,0.1l-1.7,1.5c-0.0,0.0 -0.1,0.1 -0.1,0.1c-0.0,0.0 -0.1,0.0 -0.2,0.1l-1.9,0.8c-0.8,0.3 -1.7,-0.0 -2.1,-0.8z\"/><circle cx=\"100\" cy=\"51\" r=\"10.5\"/>"};
const IWICV = {"c-adductor-side-lunge":"38 42 126 126","c-biceps-wall-stretch":"18 26 144 144","c-calf-wall-stretch":"39 28 133 133","c-cat-cow":"25 37 144 144","c-childs-pose":"25 65 136 136","c-cross-body-shoulder-stretch":"43 34 138 138","c-doorway-chest-stretch":"35 26 144 144","c-easy-walk":"33 34 137 137","c-glute-stretch-seated":"43 66 106 106","c-hamstring-stretch":"38 52 120 120","c-hip-flexor-stretch":"32 28 133 133","c-lat-stretch":"16 40 160 160","c-neck-side-stretch":"46 42 130 130","c-overhead-side-bend":"28 23 148 148","c-overhead-triceps-stretch":"34 34 137 137","c-pigeon-stretch":"22 16 156 156","c-puppy-pose":"14 47 152 152","c-standing-quad-stretch":"33 34 136 136","c-upper-back-hug":"31 34 138 138","c-wall-pec-stretch":"13 26 144 144","c-wrist-flexor-stretch":"48 34 138 138","w-90-90-hip-switch":"38 68 116 116","w-ankle-rocks":"24 50 124 124","w-band-dislocate":"25 25 150 150","w-band-pull-apart":"32 34 138 138","w-bodyweight-squat":"38 38 123 123","w-cat-cow":"25 43 144 144","w-cossack-squat":"36 45 121 121","w-cross-body-arm-swing":"51 34 138 138","w-dead-hang":"24 20 152 152","w-face-pull-light":"46 34 137 137","w-glute-bridge":"14 46 171 171","w-hip-circles":"31 34 138 138","w-incline-push-up":"22 32 162 162","w-jumping-jacks":"28 23 145 145","w-leg-swing-front":"18 26 146 146","w-leg-swing-side":"32 26 145 145","w-light-curl":"31 34 138 138","w-light-lat-pulldown":"42 28 134 134","w-light-pushdown":"44 28 142 142","w-push-up":"22 58 146 146","w-rowing-machine":"36 26 142 142","w-scapula-pull-up":"24 20 152 152","w-scapula-push-up":"22 48 142 142","w-shoulder-external-rotation":"44 34 138 138","w-torso-twist":"42 34 138 138","w-walking-lunge":"26 34 128 128","w-world-greatest-stretch":"16 32 142 142","w-wrist-circles":"31 34 138 138"};
const IWICN = {"Arm circles":"w-cross-body-arm-swing","Band pull-aparts":"w-band-pull-apart","Scap push-ups":"w-scapula-push-up","Push-ups":"w-push-up","Wrist circles":"w-wrist-circles","Band dislocates":"w-band-dislocate","Shoulder external rotation":"w-shoulder-external-rotation","Incline push-ups":"w-incline-push-up","Cat-cow":"w-cat-cow","Dead hang":"w-dead-hang","Torso twists":"w-torso-twist","Scap pull-ups":"w-scapula-pull-up","Light face pulls":"w-face-pull-light","Light lat pulldown":"w-light-lat-pulldown","Bodyweight squats":"w-bodyweight-squat","Leg swings":"w-leg-swing-front","Hip circles":"w-hip-circles","Walking lunges":"w-walking-lunge","Ankle rocks":"w-ankle-rocks","Glute bridges":"w-glute-bridge","Cossack squats":"w-cossack-squat","World's greatest stretch":"w-world-greatest-stretch","Doorway chest stretch":"c-doorway-chest-stretch","Overhead triceps stretch":"c-overhead-triceps-stretch","Cross-body shoulder stretch":"c-cross-body-shoulder-stretch","Child's pose":"c-childs-pose","Wall pec stretch":"c-wall-pec-stretch","Biceps wall stretch":"c-biceps-wall-stretch","Wrist flexor stretch":"c-wrist-flexor-stretch","Lat stretch":"c-lat-stretch","Puppy pose":"c-puppy-pose","Upper back hug":"c-upper-back-hug","Overhead side bend":"c-overhead-side-bend","Neck side stretch":"c-neck-side-stretch","Hip flexor stretch":"c-hip-flexor-stretch","Hamstring stretch":"c-hamstring-stretch","Quad stretch":"c-standing-quad-stretch","Pigeon stretch":"c-pigeon-stretch","Adductor side lunge":"c-adductor-side-lunge","Calf wall stretch":"c-calf-wall-stretch","Seated glute stretch":"c-glute-stretch-seated"};
const iwIco = k => IWICO[k] ? '<svg viewBox="' + IWICV[k] + '" aria-hidden="true" class="ifig"><g fill="currentColor" fill-rule="evenodd">' + IWICO[k] + "</g></svg>" : "";
const iwFigOf = n => iwIco(IWICN[n]);
const IWHDF = { w: { chest: "Push-ups", chestB: "Band dislocates", back: "Dead hang", backB: "Light lat pulldown", legs: "Walking lunges", legsB: "World's greatest stretch" },
c: { chest: "Doorway chest stretch", chestB: "Wall pec stretch", back: "Lat stretch", backB: "Puppy pose", legs: "Hamstring stretch", legsB: "Pigeon stretch" } };
const iwPhKey = (s, w) => { const k = iwKind(s, w === "w" ? 0 : s.items.length - 1); return k + (/B$/.test(s.dayKey || "") ? "B" : ""); };
const iwHdFig = (w, s) => { s = s || activeSession(); const k = s ? iwPhKey(s, w) : "chest"; return iwIco(IWICN[IWHDF[w][k] || IWHDF[w][k.replace(/B$/, "")]]); };
const iwCoolHd = s => iwHdFig("c", s);
const iwWarmFig = s => iwHdFig("w", s);
function iwPhase(s, w, kind) {
const P = IWPH[w], L = iwPhList(s, w), done = fixDone(s, w, L.length), n = done.filter(Boolean).length, cool = w === "c";
let h = '<div class="iw-mc kd-' + (kind || iwKind(s, 0)) + " iw-ph" + (cool ? " cool" : "") + '"><div class="phic">' + (cool ? iwCoolHd(s) : iwWarmFig(s)) + '</div><div class="tx">'
+ '<button class="no" data-a="iwList">' + P.eyebrow + "</button><h2>" + P.title + '</h2><span class="ps">' + (n ? n + " of " + L.length + " done" : P.sub) + "</span></div></div>";
h += '<div class="iw-pages one" id="iwpages"><section class="iw-page"><div class="iw-list">';
L.forEach((m, k) => { const f = iwFigOf(m[0]); h += '<div class="iw-row ph' + (f ? " fig" : "") + (done[k] ? " iwd done" : "") + (k ? " sep" : "") + '">' + (f ? '<span class="pf">' + f + "</span>" : '<span class="no">' + (k + 1) + "</span>")
+ '<span class="m"><b>' + esc(m[0]) + "</b><span>" + esc(m[1]) + '</span></span><button class="ck" data-a="fix" data-k="' + w + k + '" aria-label="' + (done[k] ? "Done" : "Mark done") + '"><span>' + IWI.check + "</span></button></div>"; });
h += "</div></section></div>";
return h;
}
{ const _il2 = ACT.iwList; ACT.iwList = function () { const r = _il2.apply(this, arguments); const rows = $$("#sheet .iw-lr"); const last = rows[rows.length - 1]; if (last) { const t = last.querySelector(".iw-lt.w"); if (t) t.innerHTML = iwCoolHd(); } return r; }; }
function iwLastOf(exId) { const { H, demo } = iwHistAll(exId), P = H.filter(x => !x.today); return { L: P[P.length - 1] || null, demo }; }
const IWSAMP = "";   // 15.22: sample data looks real, so it carries no label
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
{ const _rp13 = renderPage; renderPage = function () {
const r = _rp13.apply(this, arguments);
if (PAGE && PAGE.kind === "iwrec") { const pg = $("#page"), y = pg.scrollTop; pg.innerHTML = vIwRec(); pg.dataset.c = ""; if (arguments[0]) pg.scrollTop = y; }
return r; }; }
ACT.ssAddEx = () => { if (!PENDING) return; haptic(); openSheet("Add to Superset", "", pickerHtml("ssPicked"), { tall: true, ios: true, name: "ssadd" }); };
ACT.ssPicked = el => { if (!PENDING) return; PENDING.kind = "ssadd"; PENDING.ex = el.dataset.ex; applyOrAsk(); };
{ const _ae = applyEditTo; applyEditTo = function (items, P) {
if (P && P.kind === "ssadd") { const a = items[P.i]; if (!a || !P.ex) return items;
const old = a.ss; if (old) items.forEach(x => { if (x.ss === old) x.ss = null; });
const used = new Set(items.map(x => x.ss).filter(Boolean)), L = "ABCDEFGH".split("").find(c => !used.has(c)) || "A";
const nw = { ex: P.ex, sets: a.sets || a.n || 3, ss: L }; if (a.n != null) nw.n = a.n; a.ss = L; items.splice(P.i + 1, 0, nw); return items; }
return _ae.apply(this, arguments); }; }
const IWSTK = "nitfit:strOpen";
const iwStrOpen = () => { try { return localStorage.getItem(IWSTK) === "1"; } catch (_) { return false; } };
const iwWarmHd = kind => iwWarmFig();
{ const _il3 = ACT.iwList; ACT.iwList = function () { const r = _il3.apply(this, arguments); const s = activeSession(), rows = $$("#sheet .iw-lr"); if (s && rows[0]) { const t = rows[0].querySelector(".iw-lt.w"); if (t) { t.innerHTML = iwWarmHd(iwKind(s, 0)); t.style.color = IWC[iwKind(s, 0)][0]; } }
const lt = rows.length > 1 && s ? rows[rows.length - 1].querySelector(".iw-lt.w") : null; if (lt) lt.style.color = IWC[iwKind(s, s.items.length - 1)][0];
return r; }; }
const iwHxKey = (exId, k) => "n4h_" + exId + "__" + (k || "t");
{ const _vp4 = vPage4; vPage4 = function (k) { if (typeof k === "string" && k.startsWith("n4h_")) iwN4Build(k); return _vp4.apply(this, arguments); }; }
ACT.iwHist = el => { const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i]; closeSheet(); haptic(); openPage({ kind: iwHxKey(it.ex, iwKind(s, i)) }); };
ACT.n4exd = el => { const nm = el.dataset.x, id = el.dataset.i || (allExercises().find(x => x.n === nm) || EXERCISES.find(x => x.n.toLowerCase() === String(nm).toLowerCase()) || {}).id; if (!id) return; haptic(); openPage({ kind: iwHxKey(id, iwHxFrom(el)) }); };   // 15.52: rows give the id, so any exercise in the log opens, his own ones too
const IWFROM = { s: ["#D08FE6", "#C06ADA", "#3E1D49"], m: ["#F28AB2", "#EA5E96", "#4B1A2F"] };
function iwHxFrom(el) { const k = (PAGE && PAGE.kind) || ""; return el.dataset.k || (k === "n4sets" ? "s" : /^n4(m_|lats|sdelts)/.test(k) ? "m" : null); }
const IWEZ = t => 1 - Math.pow(1 - t, 4);
function startRest() { REST = null; try { localStorage.removeItem("nitfit:rest"); } catch (_) {} }
try { localStorage.removeItem("nitfit:rest"); } catch (_) {}
try { if (REST) stopRest(); } catch (_) {}
{ const j = IWSET.findIndex(r => r[0] === "restOn"); if (j >= 0) IWSET.splice(j, 1); }
IWI.check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M6.2 12.7l3.9 3.8 7.7-8.4"/></svg>';
{ const _os15 = openSheet; openSheet = function (title, sub, html, opts) {
const nm = (opts && opts.name) || title, r = _os15.apply(this, arguments), sh = $("#sheet");
if (nm === "iwdel") sh.classList.add("pz", "pzd"); else sh.classList.remove("pzd");
sh.classList.toggle("ntn", nm === "note");
return r; }; }
let IWSTRAV = false;
function iwStrength(s, it, ex) {
let H = histFor(it.ex, s.id), demo = false; const bw = ex.eq === "bw", C = IWC[iwKind(s, s.items.indexOf(it))];
const from = new Date(); from.setDate(from.getDate() - 92); const f = iwISO(from), T0 = iwISO(new Date()); H = iwDays(H.filter(x => x.d <= T0)); const recent = H.filter(x => x.d >= f);
H = recent.length >= 2 ? recent : H.slice(-12);
if (H.length && H[0].d > iwISO(new Date(from.getTime() + 21 * 864e5))) { const f0 = H[0].d; H = iwLong(it.ex).filter(x => x.d >= f && x.d < f0).concat(H); }
if (H.length < 2) { H = iwSample(s, it, ex); demo = true; }
const best = x => iwHeavy(x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })), bw);   // 15.52: the heaviest set he really did
const B = H.map(best), V = B.map(b => bw ? b.reps : b.kg), U = bw ? "reps" : "kg";
const DT = H.map(x => iwDT(x.d).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
const AV = V.map((v, k) => { const w = V.slice(Math.max(0, k - 3), k + 1); return w.reduce((a, b) => a + b) / w.length; });
const mean = V.reduce((a, b) => a + b) / V.length, pr = Math.max(...V), fm = v => bw ? String(Math.round(v)) : n4fmt(v);
IWSTR = { V, AV, DT, B, U, bw, f: fm, pr, mean, C };
const n = V.length, last = n - 1, open = iwStrOpen();
return '<div class="iw-card iw-str s15' + (open ? "" : " cl") + (IWSTRAV ? " av" : "") + '" style="--sc:' + C[0] + '"><div class="st-hd"><div class="st-ht"><span class="ct">Strength' + "" + '</span><span class="cs">' + (bw ? "Most reps each workout" : "Heaviest set each workout") + ", last 3 months</span></div>"
+ '<button class="st-tg" data-a="iwStrTg" aria-expanded="' + open + '" aria-label="Show or hide the graph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg></button></div>'
+ '<div class="st-bd"><div class="st-in"><div class="sc3"><div><span><i></i><em id="s3l">Last time</em></span><b class="pk" id="s3a">' + fm(V[last]) + "<small>" + U + "</small>" + (bw ? "" : '<small class="rp">× ' + B[last].reps + "</small>") + '</b></div>'
+ '<div><span><i class="g"></i>Average</span><b id="s3b">' + fm(mean) + "<small>" + U + "</small></b></div>"
+ '<div><span><i class="y"></i>PR</span><b id="s3c">' + fm(pr) + "<small>" + U + "</small></b></div></div>"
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
const done = () => { on = false; lastK = -1; g.style.opacity = "0"; dot.style.opacity = "1"; l.textContent = "Last time"; a.innerHTML = S2.f(S2.V[n - 1]) + u + (S2.bw ? "" : '<small class="rp">× ' + S2.B[n - 1].reps + "</small>"); };
box.addEventListener("pointerdown", e => { on = true; lastK = -1; show(e); });
box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, done));
}
ACT.iwStrAv = el => { const c = el.closest(".iw-str"); IWSTRAV = !IWSTRAV; if (c) c.classList.toggle("av", IWSTRAV); haptic(); };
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
function iwDays(H) {
const out = []; H.forEach(x => { const l = out[out.length - 1]; if (l && l.d === x.d) { l.sets = l.sets.concat(x.sets); l.n++; if (x.today) l.today = x.today; } else out.push(Object.assign({}, x, { n: 1 })); });
return out;
}
const iwHeavy = (L, bw) => L.reduce((b, z) => (bw ? z.reps >= b.reps : z.kg > b.kg || (z.kg === b.kg && z.reps >= b.reps)) ? z : b);
const iwNoKg = (ex, H) => (ex || {}).eq === "bw" || !H.some(x => x.sets.some(z => z.kg > 0));
function iwN4Build(key) {
const m = key.match(/^n4h_(.+)__(\w+)$/); if (!m) return; const exId = m[1], k = m[2] === "t" ? null : m[2], RK = ["D", "W", "M", "6M", "Y"];
const ex = getEx(exId) || { n: exId }, C = k ? IWFROM[k] || IWC[k] || IWTEAL : IWTEAL, T = iwISO(new Date());
const H = iwDays(iwHistAll(exId).H).map(x => ({ d: x.d, n: x.n, sets: x.sets.map(z => ({ kg: z.kg || 0, reps: z.reps || 0 })) })).filter(x => x.d <= T && x.sets.length), bw = iwNoKg(ex, H), unit = bw ? "reps" : "kg", X = { bw, t: bw ? "Most reps" : "Heaviest" };
const page = N4P.n4ex.h.replace('class="n4-pg n4-glow n4-k-ex"', 'class="n4-pg n4-hx3' + (k === "p" ? " n4-k-rec" : "") + '" style="--c:' + C[0] + ";--c2:" + C[1] + '"').replace(/<h1>[^<]*<\/h1>/, "<h1>" + esc(iwNmS(ex.n, 22)) + "</h1>");
const put = (R, below) => { N4P[key] = { h: page, c: N4P.n4ex.c, i: { unit, ranges: R, avgRanges: ["M", "6M", "Y"], below, def: "M", rk: RK } }; };
const none = t => ({ ex: Object.assign({ sets: [], days: [] }, X), kind: "bars", line: true, label: X.t, value: "0", bars: [0], max: 10, ticks: [0, 5, 10], bw: .6, empty: t });
if (!H.length) { const e = none("No workouts yet"); return put({ D: e, W: e, M: e, "6M": e, Y: e }, {}); }
const best = x => iwHeavy(x.sets, bw), val = z => bw ? z.reps : z.kg, day1 = d => { const t = iwDT(d); return N4WD[t.getDay()].slice(0, 3) + " " + t.getDate() + " " + N4MON[t.getMonth()].slice(0, 3) + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : ""); };
const last = H[H.length - 1], cnt = x => x.sets.length + (x.sets.length === 1 ? " set" : " sets");
const rows = list => { const L = list.slice().reverse().slice(0, 14), n = {}; L.forEach(x => { const q = x.d.slice(0, 7); n[q] = (n[q] || 0) + x.n; });
let out = "", mon = ""; L.forEach(x => { const q = x.d.slice(0, 7), t = iwDT(x.d);
if (q !== mon) { if (mon) out += "</div>"; out += '<h3 class="dc-mh"><b>' + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "") + "</b><span>" + n[q] + (n[q] === 1 ? " workout" : " workouts") + '</span></h3><div class="dc-l">'; mon = q; }
out += '<div class="dc-c">' + iwDTile(x.d) + '<div class="dc-m"><b>' + iwSR(best(x), bw) + "<span> · " + cnt(x) + '</span></b></div><i class="dc-a">' + iwAgoS(x.d) + "</i></div>"; });
return out + (mon ? "</div>" : ""); };
const below = L => '<h2 class="n4-sh">Workouts</h2>' + (L.length ? rows(L) : '<p class="hx3-no">No workouts in this time.</p>') + '<div style="height:calc(var(--sab) + 30px)"></div>';
const st = bw ? 1 : 2.5, nice = (lo, hi) => { const pad = Math.max(st, (hi - lo) * .3); let a = Math.floor((lo - pad) / st) * st, b = Math.ceil((hi + pad) / st) * st; if (a < 0) a = 0; if (b - a < 2 * st) b = a + 2 * st; if (((b - a) / st) % 2) b += st; return [a, b]; };
const line = (L, at, o) => { if (!L.length) return Object.assign(none("No workouts in this time"), o);
const B = L.map(best), V = B.map(val), av = iwCentre(V), [lo, hi] = nice(Math.min(...V), Math.max(...V));
return Object.assign({ kind: "bars", line: true, nodots: true, label: X.t, value: n4fmt(Math.max(...V)), bars: V, xs: L.map(x => at(x.d)), av, mean: V.reduce((a, b) => a + b, 0) / V.length, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: .6, tips: L.map(x => day1(x.d)),
ex: Object.assign({ sets: B }, X), avg: L.length > 1 ? { v: 0, label: "Average", text: "" } : undefined }, o); };
const R = {}, bl = {}, add = (r, L, at, o) => { R[r] = line(L, at, o); bl[r] = below(L); };
{ const L = last.sets, V = L.map(val), n = L.length, [lo, hi] = nice(Math.min(...V.filter(Boolean).concat(Math.max(...V))), Math.max(...V));
R.D = { kind: "bars", line: true, nodots: true, label: X.t, value: n4fmt(Math.max(...V)), bars: V, min: lo, max: hi, ticks: [lo, (lo + hi) / 2, hi], bw: .6, vl: [], tips: L.map((z, i) => "Set " + (i + 1)), ex: Object.assign({ sets: L, by: 1, j: L.lastIndexOf(best(last)) }, X),
xl: L.map((z, i) => ({ x: (i + .5) / n, t: (n <= 7 ? "Set " : "") + (i + 1), c: 1 })) }; bl.D = below([last]); }
const wd = [...Array(7)].map((_, i) => n4add(T, i - 6)), md = [...Array(30)].map((_, i) => n4add(T, i - 29)), from = d => H.filter(x => x.d >= d);
add("W", from(wd[0]), d => (wd.indexOf(d) + .5) / 7, { xl: wd.map((d, i) => ({ x: i / 7, t: N4WD[n4dt(d).getDay()].slice(0, 3), on: d === T })), vl: [...Array(8)].map((_, i) => i / 7), avg: undefined });
add("M", from(md[0]), d => (md.indexOf(d) + .5) / 30, { xl: n4five(md).xl, vl: n4five(md).vl });
[["6M", 6], ["Y", 12]].forEach(([r, n]) => { const G = n4months(n, n4wsd()); add(r, from(G.from), d => { const q = d.slice(0, 7), i = G.ms.indexOf(q); return (i + (+d.slice(8) - .5) / new Date(+q.slice(0, 4), +q.slice(5), 0).getDate()) / n; }, { xl: G.xl, vl: G.vl }); });
put(R, bl);
}
{ const _op = openPage; openPage = function (p) { if (p && /^n4h_/.test(p.kind || "") && N4ST[p.kind]) N4ST[p.kind].avg = false; return _op.apply(this, arguments); }; }
ACT.openEx = el => { haptic(); openPage({ kind: iwHxKey(el.dataset.ex, iwHxFrom(el)) }); };
ACT.noteSave = () => {
const t = $("#noteIn"), v = ((t && t.value) || "").trim(); if (!NOTEK) return closeSheet();
if (NOTEK.ref) addEvent("set.note", { ref: NOTEK.ref, note: v }); else (DRAFT[NOTEK.key] = DRAFT[NOTEK.key] || {}).note = v;
NOTEK = null; if (t) t.blur(); haptic(); closeSheet(); renderPage(true);
};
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
let IWRC = 0;
{ const _rp15 = renderPage; renderPage = function () { IWRC++; return _rp15.apply(this, arguments); }; }
document.addEventListener("pointerdown", e => {
if (!KP || e.target.closest("#kp") || e.target.closest('[data-a="kpOpen"]') || e.target.closest("#sheet")) return;
kpCommit(); KP = null; document.body.classList.remove("kpon"); $("#kp").classList.remove("on");
const n = IWRC; setTimeout(() => { if (!KP && IWRC === n && PAGE) renderPage(true); }, 360);
}, true);
const iwCkOn = r => !!r && (r.classList.contains("iwd") || r.classList.contains("done"));
document.addEventListener("click", e => {
const b = e.target.closest(".ck[data-a]"); if (!b) return;
const was = iwCkOn(b.closest(".iw-row")), sel = '.ck[data-a="' + b.dataset.a + '"]' + ["i", "k", "d"].filter(x => b.dataset[x] != null).map(x => '[data-' + x + '="' + b.dataset[x] + '"]').join("");
requestAnimationFrame(() => requestAnimationFrame(() => { const nb = document.querySelector(sel); if (!nb) return; const now = iwCkOn(nb.closest(".iw-row")); if (now === was) return;
nb.classList.remove("pop", "unpop"); void nb.offsetWidth; nb.classList.add(now ? "pop" : "unpop"); }));
}, true);
{ const _os16 = openSheet; openSheet = function () { const r = _os16.apply(this, arguments); $("#sheet").classList.toggle("stk", SHSTK.length > 0); return r; }; }
const IWPIMG = [];
function iwPreload(s) { if (!s || IWPRE === s.id) return; IWPRE = s.id; IWPIMG.length = 0;
s.items.forEach(it => { const im = new Image(); im.decoding = "async"; try { im.fetchPriority = "high"; } catch (_) {} im.src = iwHero(it.ex); IWPIMG.push(im); if (im.decode) im.decode().catch(() => {}); }); }
const IWEYE = '<svg class="eo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>'
+ '<svg class="ec" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/><path d="M4 3.5l16 17" stroke-width="2.2"/></svg>';
const iwCentre = V => V.map((v, k) => { const w = V.slice(Math.max(0, k - 1), k + 2); return w.reduce((a, b) => a + b) / w.length; });
{ const _st16 = iwStrength; iwStrength = function (s, it, ex) {
let h = _st16.apply(this, arguments);
h = h.replace(/(<button class="st-tg"[^>]*>)<svg[\s\S]*?<\/svg>(<\/button>)/, "$1" + IWEYE + "$2");
if (IWSTR) { const AV = iwCentre(IWSTR.V), old = IWSTR.AV; IWSTR.AV = AV; const C = IWSTR.C;
h = h.replace(/<div class="sch" id="sch">[\s\S]*?<\/svg>/, '<div class="sch" id="sch">' + iwChart(IWSTR.V, IWSTR.DT, AV, C)); void old; }
return h; }; }
function iwDTile(d) { const t = iwDT(d); return '<span class="dt-t"><i>' + N4WD[t.getDay()].slice(0, 3).toUpperCase() + "</i><b>" + t.getDate() + "</b></span>"; }
function iwAgoS(d) { const n = Math.round((iwDT(iwISO(new Date())) - iwDT(d)) / 864e5);
return n <= 0 ? "Today" : n === 1 ? "Yesterday" : n < 7 ? n + "d ago" : n < 30 ? Math.floor(n / 7) + "w ago" : n < 365 ? Math.floor(n / 30) + "mo ago" : Math.floor(n / 365) + "y ago"; }
Object.assign(W7SF, {
dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 6.5v11M6.5 12h11"/></svg>',
addc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9.3" width="3" height="5.4" rx="1"/><rect x="17.5" y="9.3" width="3" height="5.4" rx="1"/><path d="M6.5 12h11"/></svg>',
list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9.5 7h9M9.5 12h9M9.5 17h9"/><circle cx="5.6" cy="7" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.6" cy="17" r="1.3" fill="currentColor" stroke="none"/></svg>',
cycle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/><path d="M9.6 15.6l1.8 1.6 3.2-3.6"/></svg>',
});
{ const _os19 = openSheet; openSheet = function (title, sub, html, opts) {
const r = _os19.apply(this, arguments), sh = $("#sheet"), nm = (opts && opts.name) || "";
sh.dataset.n = nm;
if (nm === "sspick") sh.classList.remove("stk");          // Superset: no back arrow (Nit, 20 Dec)
return r; }; }
IWI3.resume = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M17.1 6.9A7.2 7.2 0 1 1 12 4.8"/><path d="M9.6 2.4L12.2 4.8 9.6 7.2"/></svg>';
ACT.ssPick = el => {
const c = ctxOf(el), items = c.day ? planFor(c.day) : activeSession().items;
PENDING = Object.assign({ kind: "ss" }, c);
const row = (it, j) => '<button class="opt ss19" data-a="ssWith" data-j="' + j + '"><div class="thumb" style="width:40px;height:40px">' + thumbFor(it.ex) + '</div><div class="m"><b>' + esc(iwNmS((getEx(it.ex) || {}).n || "", 30)) + "</b></div></button>";
openSheet("Superset", iwNmS((getEx(items[c.i].ex) || {}).n || "", 30), '<div class="ss19-l">' + items.map((it, j) => j === c.i ? "" : row(it, j)).join("")
+ '<button class="opt ss19 add" data-a="ssAddEx"><span class="ss19-p">' + IWI3.plus + '</span><div class="m"><b>Another exercise</b></div></button>'
+ (items[c.i].ss ? '<button class="opt ss19 red" data-a="ssWith" data-j="-1"><span class="ss19-p">' + I.remove + '</span><div class="m"><b>Remove from superset</b></div></button>' : "") + "</div>", { name: "sspick" });
};
const IWSH = [[/\bone[- ]arm\b/i, "1-arm"], [/\bsingle[- ]arm\b/i, "1-arm"], [/\bsingle[- ]leg\b/i, "1-leg"], [/\b(?:overhead|shoulder) press\b/i, "OHP"],
[/\bromanian deadlift\b/i, "RDL"], [/\bbulgarian split squat\b/i, "BSS"], [/\bdumbbell\b/i, "DB"], [/\bbarbell\b/i, "BB"], [/\bextension\b/i, "ext."],
[/\bchest-supported\b/i, "CS"], [/\bstanding\s+/i, ""], [/\bseated\s+/i, ""]];
function iwNmS(n, max) {
n = String(n || ""); max = max || 18; if (n.length <= max) return n;
for (const [re, to] of IWSH) { if (n.length <= max) break; n = n.replace(re, to).replace(/\s{2,}/g, " ").trim(); }
return n.charAt(0).toUpperCase() + n.slice(1);
}
const iwSR = (z, bw) => bw ? (z.reps || 0) + "R" : fmtKg(z.kg || 0) + " kg × " + (z.reps || 0) + "R";
function iwChipsMore(s, i, it) {
const d = ' data-i="' + i + '"', ex = getEx(it.ex) || {}, nk = s.id + ":" + i + ":", R = rowsFor(s, i);
const has = R && R.rows.some((r, k) => (R.logged[k] && R.logged[k].note) || (DRAFT[nk + k] && DRAFT[nk + k].note));
return '<button data-a="iwHist"' + d + ">" + IWI2.hist + "History</button>"
+ '<button class="' + (has ? "has" : "") + '" data-a="iwNoteSet"' + d + ">" + IWI2.note + "Notes</button>"
+ '<button data-a="iwLast"' + d + ">" + IWI3.last + "Last Time</button>"
+ '<button data-a="swapEx"' + d + ">" + IWI.swap + "Swap</button>"
+ '<button data-a="iwRec"' + d + ">" + IWI2.rec + "Records</button>";
}
ACT.iwNoteSet = el => {
const s = activeSession(); if (!s) return; const i = +el.dataset.i, R = rowsFor(s, i); if (!R) return;
const c = iwCur(s, i); let k = c ? c.k : -1;
if (k < 0) for (let q = R.rows.length - 1; q >= 0; q--) if (R.logged[q]) { k = q; break; }
if (k < 0) k = 0;
if (KP) kpClose(true); KP = { i, k, f: "reps", buf: "", typed: false }; ACT.kpNote();
};
ACT.kpNote = () => {
if (!KP) return; kpCommit(); const c = kpCtx(), key = kpKey(), cur = c.st ? (c.st.note || "") : ((DRAFT[key] || {}).note || "");
NOTEK = { key, ref: c.st ? c.st.id : null, i: KP.i, k: KP.k };
const now = new Date(), dt = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) + " at " + now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
kpClose(true);
openSheet("", "", '<div class="nt15 nt19"><div class="nt19-bar"><button class="nt19-bk" data-a="closeSheet" aria-label="Back">' + IWI2.back + '</button>'
+ '<button class="nt19-ok" data-a="noteSave" aria-label="Save"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg></button></div>'
+ '<p class="nt15-dt">' + dt + '</p><h3 class="nt15-h">' + esc(iwNmS(c.ex.n, 22)) + " · Set " + (NOTEK.k + 1) + '</h3><textarea id="noteIn" class="nt15-tx" rows="7" placeholder="How did it feel?">' + esc(cur) + "</textarea></div>", { name: "note", ios: true, tall: true });
const t = $("#noteIn"); if (t) { try { t.focus({ preventScroll: true }); const n = t.value.length; t.setSelectionRange(n, n); } catch (_) {} }
};
{ const _pg19 = padGrid; padGrid = function (act, hideAct, extra, corner, go, note) { return _pg19.call(this, act, hideAct, extra, corner, go, "").replace('<div class="kp-acc"></div>', ""); }; }
const IWLIM = { kg: [500, "Weights go up to 500 kg"], reps: [100, "Reps go up to 100"], p: [50, "Partial reps go up to 50"] };
let IWERRT = 0;
function iwErr(anchor, msg) {
let e = document.getElementById("iwerr"); if (!e) { e = document.createElement("div"); e.id = "iwerr"; e.setAttribute("role", "alert"); document.body.appendChild(e); }
e.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 6.8v6.2" stroke="#1c1c1e" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.6" r="1.3" fill="#1c1c1e"/></svg><span>' + esc(msg) + "</span>";
const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { top: innerHeight / 2, left: innerWidth / 2, width: 0, bottom: innerHeight / 2 };
e.style.visibility = "hidden"; e.classList.add("on"); const w = e.offsetWidth, h = e.offsetHeight;
let top = r.top - h - 8; if (top < 50) top = r.bottom + 8;
e.style.top = top + "px"; e.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + "px"; e.style.visibility = "";
e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop");
if (navigator.vibrate) navigator.vibrate([8, 40, 8]);
clearTimeout(IWERRT); IWERRT = setTimeout(() => { e.classList.remove("on", "pop"); IWERRT = setTimeout(() => { e.style.visibility = "hidden"; }, 320); }, 2400);
}
const iwKpOver = () => { if (!KP || !IWLIM[KP.f]) return false; const n = numIn(KP.buf); return n != null && n > IWLIM[KP.f][0]; };
const iwKpCell = () => KP && ($('[data-a="kpOpen"][data-i="' + KP.i + '"][data-k="' + KP.k + '"][data-f="' + KP.f + '"]') || $('.tr[data-i="' + KP.i + '"][data-k="' + KP.k + '"]'));
["kpKey", "kpStep"].forEach(n => { const _f = ACT[n]; ACT[n] = function (el) {
if (!KP) return _f.apply(this, arguments); const b = KP.buf, t = KP.typed, f = KP.f;
const r = _f.apply(this, arguments);
if (KP && KP.f === f && iwKpOver()) { KP.buf = b; KP.typed = t; kpShow(); if (KP.f === "kg") paintKp(); iwErr(iwKpCell(), IWLIM[KP.f][1]); }
return r; }; });
{ const _kc19 = kpCommit; kpCommit = function () { if (iwKpOver()) { KP.typed = false; KP.buf = ""; return; } return _kc19.apply(this, arguments); }; }
const iwGpLim = () => { if (!GP) return null; if (GP.k === "wIn") return [300, "Body weight goes up to 300 kg"];
if (/:reps$|:r$/.test(GP.k) || GP.unit === "reps") return [100, "Reps go up to 100"];
if (GP.unit === "kg") return [500, "Weights go up to 500 kg"]; if (GP.unit === "cm") return [300, "That is more than 300 cm"]; if (GP.unit === "%") return [75, "Body fat goes up to 75%"]; return null; };
["gpKey", "gpStep"].forEach(n => { const _f = ACT[n]; if (!_f) return; ACT[n] = function (el) {
if (!GP) return _f.apply(this, arguments); const b = GP.buf, t = GP.typed, r = _f.apply(this, arguments), L = iwGpLim(), v = GP && numIn(GP.buf);
if (GP && L && v != null && v > L[0]) { GP.buf = b; GP.typed = t; gpShow(); iwErr(gpEl(), L[1]); }
return r; }; });
{ const _ed19 = exDone; exDone = function (s, i) { if (!_ed19.apply(this, arguments)) return false; const it = s.items[i];
for (let k = 0; k < (it.n || 0); k++) { const pl = IWDROP[s.id + ":" + i + ":" + k]; if (pl && pl.length) return false; } return true; }; }
{ const _dt19 = ACT.iwDropTick; ACT.iwDropTick = function (el) {
const s = activeSession(); if (!s) return _dt19.apply(this, arguments);
const i = +el.dataset.i, k = +el.dataset.k, d = +el.dataset.d, was = iwDropsLogged(s, i, k).length, r = _dt19.apply(this, arguments);
if (d < was || iwDropsLogged(s, i, k).length <= was) return r;              // an untick, or nothing was logged
const p = partnerIndex(s.items, i);
if (setOn("autoNext") && exDone(s, i) && (p < 0 || exDone(s, p))) {
let n = -1; for (let j = 0; j < s.items.length; j++) if (!exDone(s, j)) { n = j; break; }
LOGI = n < 0 ? s.items.length : n; toast(n < 0 ? "All exercises done. Cool down next." : "Next: " + (getEx(s.items[n].ex) || {}).n);
$("#page").scrollTop = 0; renderPage();
}
return r; }; }
{ const _fx19 = ACT.fix; ACT.fix = el => { _fx19(el); const s = activeSession(); if (!s) return;
if (String(el.dataset.k || "")[0] !== "c" || LOGI !== s.items.length || !iwPhDone(s, "c")) return;
const id = s.id; setTimeout(() => { const t = activeSession(); if (!t || t.id !== id || LOGI !== t.items.length || !iwPhDone(t, "c") || SHEET || !PAGE || PAGE.kind !== "log") return;
toast("Cool-down done. Workout finished."); ACT.finish(); }, 2600); }; }
{ const _op19 = openPage; openPage = function (p) {
const pg = $("#page"); if (PAGE && pg && !PAGE._dom) { PAGE.__snap = { h: pg.innerHTML, y: pg.scrollTop, c: pg.dataset.c || "" }; }
return _op19.apply(this, arguments); }; }
(() => { const pg = document.getElementById("page"); if (!pg || !window.MutationObserver) return; let un = null;
const hide = () => { if (un) { un.remove(); un = null; } };
new MutationObserver(() => {
const m = /translateX\(([\d.]+)px\)/.exec(pg.style.transform || ""), prev = STACK[STACK.length - 1], D = n7ok(prev) && prev._dom;   // 15.52: the kept page itself where there is one (home/stack.js)
if (!m || !PAGE || !prev || !(D || prev.__snap)) return hide();
if (!un && D) { un = D.h; pg.after(un); un.scrollTop = D.y; }
if (!un) { un = document.createElement("div"); un.className = "scr pg-under"; un.setAttribute("aria-hidden", "true"); un.dataset.c = prev.__snap.c;
un.innerHTML = prev.__snap.h.replace(/\sid="[^"]*"/g, ""); pg.parentNode.insertBefore(un, pg); un.scrollTop = prev.__snap.y; }
const w = pg.clientWidth || innerWidth, x = Math.min(1, +m[1] / w);
un.style.transform = "translateX(" + (-28 * (1 - x)) + "%)"; un.style.setProperty("--dim", String(.38 * (1 - x)));
}).observe(pg, { attributes: true, attributeFilter: ["style"] });
const _pb = ACT.pageBack; ACT.pageBack = function () { hide(); return _pb.apply(this, arguments); };
})();
function iwOffTop(el, anc) { let y = 0, e = el; while (e && e !== anc) { y += e.offsetTop; e = e.offsetParent; } return y; }
(() => { const pg = document.getElementById("page"); if (!pg) return; let q = 0;
pg.addEventListener("scroll", () => { if (q) return; q = requestAnimationFrame(() => { q = 0; iwStack(); }); }, { passive: true });
addEventListener("resize", () => requestAnimationFrame(iwStack)); })();
{ const _rp19 = renderPage; renderPage = function () { const r = _rp19.apply(this, arguments); requestAnimationFrame(iwStack); return r; }; }
{ const _nr19 = n4redraw; n4redraw = function () { const r = _nr19.apply(this, arguments); requestAnimationFrame(iwStack); return r; }; }
ACT.iwLast = el => {
const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || {}, bw = ex.eq === "bw", { L, demo } = iwLastOf(it.ex), C = IWC[iwKind(s, i)] || IWTEAL;
let h;
if (!L) h = '<p class="lt9-empty">This is your first time doing ' + esc(iwNmS(ex.n || "this exercise", 30)) + ". Next time, this shows what you did today.</p>";
else {
const now = sessionSets(s.id).filter(x => x.exId === it.ex && !x.w).sort((a, b) => a.idx - b.idx);
const { H } = iwHistAll(it.ex), past = H.filter(x => !x.today && x.d < L.d), P = past[past.length - 1];
const top = x => x.sets.reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b);
const t = top(L), tot = L.sets.reduce((a, z) => a + (z.reps || 0), 0);
h = '<div class="lt9-hd">' + iwDTile(L.d) + '<div class="lt9-ht"><b>' + N4WD[iwDT(L.d).getDay()] + "</b><span>" + iwAgo(L.d).replace(/^./, c => c.toUpperCase()) + "</span></div>" + "</div>";
const cmp = "";
h += '<div class="lt9-top" style="--c1:' + C[0] + ";--c2:" + C[1] + '"><span class="lt9-l">Top set</span><b class="lt9-v">' + (bw ? t.reps + "<small>R</small>" : fmtKg(t.kg || 0) + "<small>kg</small><u>×</u>" + t.reps + "<small>R</small>") + "</b>" + cmp + "</div>";
h += '<div class="lt9-g">' + L.sets.map((z, k) => { const n = now[k]; let td = "";
if (n) { const up = bw ? n.reps - z.reps : ((n.kg || 0) - (z.kg || 0)) || ((n.reps || 0) - (z.reps || 0)) / 100;
td = '<span class="lt9-td ' + (up > 0 ? "up" : up < 0 ? "dn" : "eq") + '">Today ' + iwSR(n, bw) + "</span>"; }
return '<div class="lt9-r"><span class="lt9-n">Set ' + (k + 1) + '</span><span class="lt9-rv"><b>' + iwSR(z, bw) + "</b>" + td + "</span>"
+ (z.rir != null ? '<span class="rir ' + iwRirC(z.rir) + '">' + iwRir(z.rir) + "</span>" : '<span class="lt9-nr"></span>') + "</div>"; }).join("") + "</div>";
h += '<div class="lt9-g lt9-s"><div class="lt9-r"><span class="lt9-n">Total reps</span><span class="lt9-rv"><b>' + tot + "R</b></span></div>"
+ (bw ? "" : '<div class="lt9-r"><span class="lt9-n">Total weight</span><span class="lt9-rv"><b>' + iwNum(L.sets.reduce((a, z) => a + (z.kg || 0) * (z.reps || 0), 0)) + " kg</b></span></div>") + "</div>";
}
openSheet("Last Time", iwNmS(ex.n || "", 30), '<div class="iw-sheet iw8 lt9">' + h + "</div>", { ios: true, name: "iwlast" });
};
const IWI19 = {
up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5.5M6 11l6-6 6 6"/></svg>',
dn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v13.5M6 13l6 6 6-6"/></svg>'
};
document.addEventListener("click", e => {
const b = e.target.closest && e.target.closest(".r9-rb"); if (!b) return; const bp = b.querySelector(".r9-bp"), I = [...bp.children], r = bp.getBoundingClientRect();
const k = Math.max(0, Math.min(I.length - 1, Math.floor((e.clientX - r.left) / r.width * I.length))), kg = b.dataset.kg.split(","), rp = b.dataset.r.split(",");
I.forEach((x, j) => x.classList.toggle("on", j === k)); [...b.querySelectorAll(".r9-bx span")].forEach((x, j) => x.classList.toggle("on", j === k));
const v = $("#r9rv"); if (v) v.innerHTML = fmtKg(+kg[k]) + "<small>kg</small><u>×</u>" + rp[k] + "<small>R</small>"; haptic();
});
{ const _vl19 = vLog; vLog = function () { const h = _vl19.apply(this, arguments);
return typeof h === "string" ? h.replace(/(<div class="iw-mc[^>]*>[\s\S]*?<h2>)([^<]*)(<\/h2>)/, (m, a, n, b) => a + iwNmS(n, 21) + b) : h; }; }
function paintMini() {
const m = $("#mini"), s = activeSession(), show = !!(s && !PAGE && (isStandalone() || /dev/.test(location.search)));
m.hidden = !show; document.body.classList.toggle("hasmini", show);
if (!show) return;
const ci = pickLogi(s), P = pauseOf(s), n = s.items.length, inEx = ci >= 0 && ci < n, it = inEx ? s.items[ci] : null, ex = it ? getEx(it.ex) || {} : null;
const R = inEx ? rowsFor(s, ci) : null, done = R ? R.rows.filter((r, k) => R.logged[k]).length : 0, tot = it ? it.n || (R ? R.rows.length : 0) : 0;
const ph = inEx ? null : ci >= n ? "c" : "w", PL = ph ? iwPhList(s, ph) : null, pd = ph ? fixDone(s, ph, PL.length).filter(Boolean).length : 0;
const C = IWC[inEx ? iwKind(s, ci) : iwKind(s, ph === "c" ? n - 1 : 0)] || IWTEAL, p = tot ? done / tot : ph ? pd / PL.length : 0, L = 2 * Math.PI * 20;
const name = inEx ? iwNmS(ex.n || "", 17) : ph === "c" ? "Cool-down" : "Warm-up", sub = inEx ? "Set " + Math.min(tot, done + 1) + " of " + tot : "Move " + Math.min(PL.length, pd + 1) + " of " + PL.length;
m.style.setProperty("--mc", C[0]);
m.innerHTML = '<button class="m19" data-a="resume" aria-label="Open workout"><span class="m19-t"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="20" class="tr"/><circle cx="23" cy="23" r="20" class="pr" stroke-dasharray="' + L.toFixed(1) + '" stroke-dashoffset="' + (L * (1 - p)).toFixed(1) + '"/></svg>'
+ (it ? '<span class="m19-i">' + tallThumb(it.ex) + "</span>" : '<span class="m19-i e">' + IWI.flag + "</span>") + '</span><span class="m19-x"><b>' + esc(name) + "</b><small>" + sub + ' · <span class="clock' + (P.at ? " paused" : "") + '" id="mclock">' + fmtClock(elapsed(s)) + "</span></small></span></button>"
+ '<button class="mb" data-a="pauseToggle" aria-label="' + (P.at ? "Resume" : "Pause") + '">' + (P.at ? I.play : I.pause) + '</button><button class="mb m19n" data-a="miniSkip" aria-label="Next exercise">' + IWI.skip + "</button>";
}
function iwFold() {
let f = document.getElementById("fold"); const T = $("#tabs"); if (!T) return;
const ico = t => { const b = T.querySelector('[data-tab="' + t + '"] .tic svg.f') || T.querySelector('[data-tab="' + t + '"] .tic svg'); return b ? b.outerHTML : ""; };
if (!f) { f = document.createElement("div"); f.id = "fold"; document.body.appendChild(f); }
if (f.dataset.tab !== TAB || !f.querySelector(".fb")) f.innerHTML = '<button class="fb" data-a="iwUnfold" aria-label="Show tabs">' + ico(TAB) + "</button>";
f.dataset.tab = TAB;
}
ACT.iwUnfold = () => { haptic(); setFold(false); };
Object.assign(W7SF, {
dumbbell: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="1.6" y="9" width="2.6" height="6" rx="1.2"/><rect x="4.6" y="6.4" width="3.3" height="11.2" rx="1.5"/><rect x="7.6" y="10.9" width="8.8" height="2.2" rx="1.1"/><rect x="16.1" y="6.4" width="3.3" height="11.2" rx="1.5"/><rect x="19.8" y="9" width="2.6" height="6" rx="1.2"/></svg>',
addc: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2.5" y="4.8" width="13" height="2.1" rx="1.05"/><rect x="2.5" y="10.4" width="13" height="2.1" rx="1.05"/><rect x="2.5" y="16" width="7.5" height="2.1" rx="1.05"/><rect x="12.8" y="16.05" width="9.4" height="2.2" rx="1.1"/><rect x="16.4" y="12.45" width="2.2" height="9.4" rx="1.1"/></svg>',
list: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="4.3" cy="6" r="1.75"/><circle cx="4.3" cy="12" r="1.75"/><circle cx="4.3" cy="18" r="1.75"/><rect x="8.4" y="4.95" width="13.2" height="2.1" rx="1.05"/><rect x="8.4" y="10.95" width="13.2" height="2.1" rx="1.05"/><rect x="8.4" y="16.95" width="13.2" height="2.1" rx="1.05"/></svg>',
cycle: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6.5 3.6h11A3.4 3.4 0 0 1 20.9 7v1.6H3.1V7a3.4 3.4 0 0 1 3.4-3.4z"/><rect x="3.95" y="4.45" width="16.1" height="15.6" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.7"/><g fill="currentColor"><rect x="6.6" y="11" width="2.4" height="2.2" rx=".6"/><rect x="10.8" y="11" width="2.4" height="2.2" rx=".6"/><rect x="15" y="11" width="2.4" height="2.2" rx=".6"/><rect x="6.6" y="15" width="2.4" height="2.2" rx=".6"/><rect x="10.8" y="15" width="2.4" height="2.2" rx=".6"/></g></svg>'
});
document.addEventListener("keydown", e => { if (e.key !== "f" || !/dev/.test(location.search) || (e.target.closest && e.target.closest("input,textarea"))) return; setFold(!document.body.classList.contains("tsmall")); });
(() => { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (_) {}
const need = () => !!(REST && (!REST.rang || Date.now() - REST.end < 3000));
const wake = () => { try { if (AC && AC.state === "suspended" && need()) AC.resume(); } catch (_) {} };
document.addEventListener("touchend", wake, { passive: true }); document.addEventListener("click", wake);
setInterval(() => { try { if (AC && AC.state === "running" && !need()) AC.suspend(); } catch (_) {} }, 2500);
{ const _b20 = beep; beep = function () { try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; if (AC && AC.state === "suspended") AC.resume(); } catch (_) {} return _b20.apply(this, arguments); }; }
})();
let IWPZR = 0;
ACT.iwPzResume = () => {
const s = activeSession(); if (!s) return; const t = Date.now(); if (t - IWPZR < 700) return; IWPZR = t;
iwResume(s); closeSheet(); haptic(); if (PAGE) renderPage(true); else paintMini();
};
{ const _ps20 = iwPauseSheet; iwPauseSheet = function () { const r = _ps20.apply(this, arguments);
const b = document.querySelector("#sheet .pz-go"); if (b) { b.dataset.a = "iwPzResume"; b.setAttribute("aria-label", "Resume workout"); } return r; }; }
let IWLS = null;
const iwLogiKey = s => "nitfit:logi:" + s.id;
{ const _pl20 = pickLogi; pickLogi = function (s) {
if (!s) return _pl20.apply(this, arguments);
if (LOGI != null && IWLS != null && IWLS !== s.id) LOGI = null;
if (LOGI == null) { try { const v = localStorage.getItem(iwLogiKey(s)); if (v != null && +v >= -1 && +v <= s.items.length) LOGI = +v; } catch (_) {} }
const r = _pl20.call(this, s); IWLS = s.id;
try { if (localStorage.getItem(iwLogiKey(s)) !== String(r)) localStorage.setItem(iwLogiKey(s), String(r)); } catch (_) {}
return r; }; }
const R20D = {};
function iwR20Glow(ch, k) { const I = ch.querySelectorAll(".r20-bp i"), b = I[k], g = ch.querySelector(".r20-gl"); if (!b || !g) return;
g.style.setProperty("--x", (b.offsetLeft + b.offsetWidth / 2) + "px"); g.classList.add("on"); }
function iwR20Pick(ch, k) {
const D = R20D[ch.dataset.id]; if (!D) return; const I = [...ch.querySelectorAll(".r20-bp i")]; k = Math.max(0, Math.min(I.length - 1, k));
if (ch.__k === k) return; ch.__k = k;
I.forEach((x, j) => x.classList.toggle("on", j === k)); iwR20Glow(ch, k);
const card = ch.closest(".r20-c"), p = D.pts[k];
const v = card.querySelector(".r20-v"), s = card.querySelector(".r20-s"), kk = card.querySelector(".r20-k");
if (v) v.innerHTML = p.big; if (s) s.textContent = p.s; if (kk && p.k) kk.textContent = p.k;
card.classList.toggle("isrec", k === D.rec); haptic();
}
(() => { let on = null;
const at = (ch, x) => { const r = ch.querySelector(".r20-bp").getBoundingClientRect(); return Math.floor((x - r.left) / r.width * ch.querySelectorAll(".r20-bp i").length); };
document.addEventListener("pointerdown", e => { const ch = e.target.closest && e.target.closest(".r20-ch"); if (!ch) return; on = ch; ch.__x0 = e.clientX; ch.__y0 = e.clientY; ch.__sc = false; iwR20Pick(ch, at(ch, e.clientX)); });
document.addEventListener("pointermove", e => { if (!on) return; if (e.pointerType === "touch" && !on.__sc && Math.abs(e.clientY - on.__y0) > 12 && Math.abs(e.clientY - on.__y0) > Math.abs(e.clientX - on.__x0)) { on = null; return; }
on.__sc = true; iwR20Pick(on, at(on, e.clientX)); });
const up = () => { on = null; }; document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
document.addEventListener("touchmove", e => { if (!on || !e.touches[0]) return; const dx = Math.abs(e.touches[0].clientX - on.__x0), dy = Math.abs(e.touches[0].clientY - on.__y0);
if (dx > dy && e.cancelable) { e.preventDefault(); iwR20Pick(on, at(on, e.touches[0].clientX)); } }, { passive: false });
})();
let IWNS = {}, IWNSK = "", IWSA = null;
const nsH = (n, open) => open ? n * 74 + (n - 1) * 10 : 74 + 11 * Math.min(n - 1, 2);
const IWNSCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5l5.5 5.5 5.5-5.5"/></svg>';
function iwNSPrep(pg) {
if (IWNSK !== PAGE.kind) { IWNS = {}; IWNSK = PAGE.kind; }
pg.querySelectorAll("h3.dc-mh").forEach(hd => {
if (hd.parentNode.classList.contains("ns-g")) return;
const l = hd.nextElementSibling; if (!l || !l.classList.contains("dc-l")) return;
const g = document.createElement("div"); g.className = "ns-g"; hd.parentNode.insertBefore(g, hd); g.appendChild(hd); g.appendChild(l);
const C = [...l.querySelectorAll(".dc-c")], n = C.length, mk = (hd.querySelector("b") || hd).textContent; g.dataset.m = mk; g.dataset.n = String(n);
C.forEach((c, k) => c.style.setProperty("--k", String(k)));
if (n > 1) hd.insertAdjacentHTML("beforeend", '<button class="ns-less" data-a="nsLess">' + IWNSCH + "Show less</button>");
const open = n <= 1 || !!IWNS[mk]; g.classList.toggle("cl", !open); l.style.height = nsH(n, open) + "px";
});
}
function nsToggle(g, open) {
const l = g.querySelector(".dc-l"), n = +g.dataset.n; if (n < 2) return; IWNS[g.dataset.m] = open;
g.querySelectorAll(".dc-c").forEach(c => { c.style.transform = ""; c.style.opacity = ""; c.style.zIndex = ""; c.style.removeProperty("--tk"); c.__on = 0; });
l.style.transform = ""; l.style.opacity = ""; l.__on = 0;
const h0 = l.offsetHeight, h1 = nsH(n, open), after = []; for (let e = g.nextElementSibling; e; e = e.nextElementSibling) after.push(e);
g.classList.add("anim"); g.classList.toggle("op", open); void g.offsetWidth; g.classList.toggle("cl", !open); l.style.height = h1 + "px"; haptic();
if (!n6still()) after.forEach(e => { if (e.animate) e.animate([{ transform: "translateY(" + (h0 - h1) + "px)" }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(.3,.85,.35,1)" }); });
clearTimeout(g.__t); g.__t = setTimeout(() => { g.classList.remove("anim", "op"); iwStack(); }, 360);
}
document.addEventListener("click", e => { const l = e.target.closest && e.target.closest(".ns-g.cl .dc-l"); if (l) nsToggle(l.closest(".ns-g"), true); });
ACT.nsLess = el => { const g = el.closest(".ns-g"); if (g) nsToggle(g, false); };
function iwStack() {
const pg = $("#page"); if (!pg || !PAGE || !String(PAGE.kind || "").startsWith("n4h_")) return;
iwNSPrep(pg);
if (!IWSA || IWSA.w !== innerWidth || IWSA.h !== innerHeight) { const cs = getComputedStyle(document.documentElement); IWSA = { w: innerWidth, h: innerHeight, sab: parseFloat(cs.getPropertyValue("--sab")) || 0, sat: parseFloat(cs.getPropertyValue("--sat")) || 0 }; }   // 15.53 speed: once, not on every frame of a scroll
const sab = IWSA.sab, sat = IWSA.sat, gap = Math.max(sab, 14) + 52; if (pg.__nsb !== gap) { pg.__nsb = gap; pg.style.setProperty("--nsb", gap + "px"); }
const B = pg.getBoundingClientRect().bottom - gap, top0 = pg.getBoundingClientRect().top, st = pg.scrollTop, P = 84, H = 74; let z = 600;
const T = top0 + sat + 6;
const fadeTop = (u, y, h) => { const tp = T - y; if (tp > 0) { u.style.opacity = Math.max(0, 1 - tp / h).toFixed(2); u.__on = 1; return true; } return false; };
const G = [...pg.querySelectorAll(".ns-g")].map(g => { const l = g.querySelector(".dc-l"), hd = g.querySelector(".dc-mh"); return { g, l, hd, ly: iwOffTop(l, pg) - st + top0, lh: l.offsetHeight, hb: hd ? hd.getBoundingClientRect().bottom : 0 }; });
G.forEach(({ g, l, hd, ly, lh, hb }, gi) => {
const cl = g.classList.contains("cl"), anim = g.classList.contains("anim");
if (cl) { l.style.zIndex = String(z--); if (anim) return; l.style.transform = ""; if (!fadeTop(l, ly, lh) && l.__on) { l.style.opacity = ""; l.__on = 0; } }
else [...l.querySelectorAll(".dc-c")].forEach((u, k) => { u.style.zIndex = String(z--); if (anim) return;
const y = ly + k * P, o = y + H - B;   // where the card would be if it did not stick
if (o <= 0) { if (fadeTop(u, y, H)) { u.style.transform = ""; u.style.removeProperty("--tk"); return; }
if (u.__on) { u.style.transform = ""; u.style.opacity = ""; u.style.removeProperty("--tk"); u.__on = 0; } return; }
const a = Math.min(o / P, 1), b = Math.max(0, Math.min((o - P) / P, 1)), c = Math.max(0, Math.min((o - 2 * P) / (P * .6), 1));
u.style.transform = "translateY(" + (22 * a + 16 * b).toFixed(1) + "px) scale(" + (1 - .045 * a - .045 * b).toFixed(3) + ")";
u.style.opacity = c ? (1 - c).toFixed(2) : ""; const tk = (gi || k ? Math.round(Math.max(0, Math.min(1, (a - .03) / .22)) * 16) / 16 : 0).toFixed(3);   /* its words are gone before the card above reaches them */ if (u.__tk !== tk || !u.__on) { u.__tk = tk; u.style.setProperty("--tk", tk); } u.__on = 1; });
if (hd) { const op = Math.max(0, Math.min(1, (B - 30 - hb) / 30)), o = op < 1 ? op.toFixed(2) : ""; if (hd.style.opacity !== o) hd.style.opacity = o; }
});
}
const IWNT = {
undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14.5L4.5 10 9 5.5"/><path d="M4.5 10h9.2a5.8 5.8 0 0 1 0 11.6H10"/></svg>',
share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 14.5V3.2M8 7l4-4 4 4"/><path d="M8.5 10H7a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V12a2 2 0 0 0-2-2h-1.5"/></svg>',
more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="18.5" cy="12" r="1.9"/></svg>'
};
let IWNTH = [];
{ const _kn20 = ACT.kpNote; ACT.kpNote = function () { const r = _kn20.apply(this, arguments);
const bar = document.querySelector("#sheet .nt19-bar"), t = $("#noteIn"); if (!bar) return r;
const ok = bar.querySelector(".nt19-ok"), bk = bar.querySelector(".nt19-bk");
bar.innerHTML = ""; bar.appendChild(bk);
bar.insertAdjacentHTML("beforeend", '<span class="nt20-sp"></span><button class="nt20-b" data-a="ntUndo" aria-label="Undo">' + IWNT.undo + '</button><span class="nt20-p"><button data-a="ntShare" aria-label="Share">' + IWNT.share + '</button><button data-a="ntMore" aria-label="More">' + IWNT.more + "</button></span>");
bar.appendChild(ok);
IWNTH = []; if (t) { let last = t.value, tm = 0; const und = bar.querySelector(".nt20-b"); und.classList.add("off");
t.addEventListener("input", () => { const now = Date.now(); if (now - tm > 700 && IWNTH[IWNTH.length - 1] !== last) { IWNTH.push(last); if (IWNTH.length > 60) IWNTH.shift(); }
tm = now; last = t.value; und.classList.toggle("off", !IWNTH.length); });
t.__nt20 = v => { last = v; und.classList.toggle("off", !IWNTH.length); }; }
return r; }; }
ACT.ntUndo = () => { const t = $("#noteIn"); if (!t || !IWNTH.length) return; const v = IWNTH.pop(); t.value = v; if (t.__nt20) t.__nt20(v); haptic(); try { t.focus({ preventScroll: true }); } catch (_) {} };
ACT.ntShare = async () => { const t = $("#noteIn"), tx = ((document.querySelector("#sheet .nt15-h") || {}).textContent || "") + (t && t.value ? "\n" + t.value : "");
try { if (navigator.share) await navigator.share({ text: tx }); else if (navigator.clipboard) { await navigator.clipboard.writeText(tx); toast("Note copied"); } } catch (_) {} };
ACT.ntMore = el => {
let m = document.getElementById("nt20m"); if (m) { m.remove(); return; }
m = document.createElement("div"); m.id = "nt20m"; m.className = "nt20-m";
m.innerHTML = '<button data-a="ntCopy">Copy note</button><button class="red" data-a="ntClear">Clear note</button>';
const sh = $("#sheet"), r = el.getBoundingClientRect(), R = sh.getBoundingClientRect(); sh.appendChild(m);
m.style.top = (r.bottom - R.top + 8) + "px"; m.style.right = Math.max(10, R.right - r.right - 40) + "px"; haptic();
};
document.addEventListener("pointerdown", e => { const m = document.getElementById("nt20m"); if (m && !e.target.closest("#nt20m,[data-a=\"ntMore\"]")) m.remove(); }, true);
ACT.ntCopy = async () => { const t = $("#noteIn"), m = document.getElementById("nt20m"); if (m) m.remove(); try { await navigator.clipboard.writeText(t ? t.value : ""); toast("Note copied"); } catch (_) {} };
ACT.ntClear = () => { const t = $("#noteIn"), m = document.getElementById("nt20m"); if (m) m.remove(); if (!t || !t.value) return;
IWNTH.push(t.value); t.value = ""; if (t.__nt20) t.__nt20(""); haptic(); try { t.focus({ preventScroll: true }); } catch (_) {} };
{ const _rp20 = renderPage; renderPage = function () { const r = _rp20.apply(this, arguments);
if (PAGE && PAGE.kind === "iwrec") requestAnimationFrame(() => document.querySelectorAll("#page .r20-ch").forEach(ch => { const g = ch.querySelector(".r20-gl"); ch.__k = +g.dataset.k; iwR20Glow(ch, +g.dataset.k); }));
return r; }; }
const sfS = (d, w) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>";
const sfF = d => '<svg viewBox="0 0 24 24" fill="currentColor">' + d + "</svg>";
const SF = {
pause: sfF('<rect x="6.2" y="4.6" width="4.1" height="14.8" rx="1.3"/><rect x="13.7" y="4.6" width="4.1" height="14.8" rx="1.3"/>'),
play: sfF('<path d="M7.6 5.4v13.2c0 1 1.1 1.6 1.9 1.1l10.1-6.6c.8-.5.8-1.7 0-2.2L9.5 4.3c-.8-.5-1.9.1-1.9 1.1z"/>'),
skip: sfF('<path d="M4.6 6.3v11.4c0 .9 1 1.4 1.7.9l8.2-5.7c.6-.4.6-1.4 0-1.8L6.3 5.4c-.7-.5-1.7 0-1.7.9z"/><rect x="16.4" y="5.3" width="3" height="13.4" rx="1.2"/>'),
x: sfS('<path d="M6.3 6.3l11.4 11.4M17.7 6.3L6.3 17.7"/>', 2),
plus: sfS('<path d="M12 4.8v14.4M4.8 12h14.4"/>', 2),
check: sfS('<path d="M5 12.6l4.4 4.4L19 7.2"/>', 2.3),
info: sfS('<circle cx="12" cy="12" r="9"/><path d="M10.4 10.8H12v5.6M10.2 16.4h3.6"/>', 1.8).replace("</svg>", '<circle cx="11.9" cy="7.7" r="1.2" fill="currentColor" stroke="none"/></svg>'),
hist: sfS('<path d="M4.1 12a7.9 7.9 0 1 0 2.3-5.6"/><path d="M6.5 3.4v3.2h3.2"/><path d="M12 7.9v4.4l3 1.9"/>', 1.85),
note: sfS('<path d="M11.2 4.6H7.1a2.6 2.6 0 0 0-2.6 2.6v9.7a2.6 2.6 0 0 0 2.6 2.6h9.7a2.6 2.6 0 0 0 2.6-2.6v-4.1"/><path d="M17.3 4.1a1.7 1.7 0 0 1 2.5 2.5l-7.7 7.7-3.3.8.8-3.3z"/>', 1.8),
cal: sfS('<rect x="3.7" y="4.9" width="16.6" height="15.2" rx="3"/><path d="M3.7 9.6h16.6M8 3.2v3.2M16 3.2v3.2"/>', 1.8).replace("</svg>", '<g fill="currentColor" stroke="none"><circle cx="8.2" cy="13.2" r="1"/><circle cx="12" cy="13.2" r="1"/><circle cx="15.8" cy="13.2" r="1"/><circle cx="8.2" cy="16.6" r="1"/><circle cx="12" cy="16.6" r="1"/></g></svg>'),
swap: sfS('<path d="M4.9 11.2a7.2 7.2 0 0 1 12.5-4.4"/><path d="M19.1 12.8a7.2 7.2 0 0 1-12.5 4.4"/>', 1.85).replace("</svg>", '<g fill="currentColor"><path d="M19.4 4.4v4.6h-4.6z"/><path d="M4.6 19.6V15h4.6z"/></g></svg>'),
trophy: sfS('<path d="M7.6 4h8.8v5.4a4.4 4.4 0 0 1-8.8 0z"/><path d="M7.6 5.9H5.2v1.3a3.3 3.3 0 0 0 3 3.3M16.4 5.9h2.4v1.3a3.3 3.3 0 0 1-3 3.3"/><path d="M12 13.8v3.4M8.7 20.2h6.6M9.6 17.2h4.8v3H9.6z"/>', 1.8),
flame: sfS('<path d="M12 20.8c-3.6 0-6.3-2.5-6.3-6 0-2.9 1.9-4.9 3.4-6.6.3 1.5 1.2 2.6 2.4 3-.4-3.1 1.1-5.8 3.3-7.6.3 2.5 1.6 4.2 2.9 5.8 1 1.2 1.5 2.5 1.5 4.3 0 4.1-3 7.1-7.2 7.1z"/>', 1.8),
flameF: sfF('<path d="M12 21.2c-3.9 0-6.8-2.7-6.8-6.5 0-3.1 2-5.3 3.7-7.1.3 1.6 1.3 2.8 2.6 3.2-.4-3.4 1.2-6.2 3.6-8.2.3 2.7 1.7 4.5 3.1 6.2 1.1 1.3 1.6 2.7 1.6 4.6 0 4.4-3.2 7.8-7.8 7.8z"/>'),
snow: sfS('<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M9.6 4.6L12 6.6l2.4-2M9.6 19.4L12 17.4l2.4 2M4.6 10.6l3-.9-.7-3M19.4 13.4l-3 .9.7 3M19.4 10.6l-3-.9.7-3M4.6 13.4l3 .9-.7 3"/>', 1.7),
dots: sfF('<circle cx="5.4" cy="12" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="18.6" cy="12" r="1.75"/>'),
menu: sfS('<path d="M4.4 7h15.2M4.4 12h15.2M4.4 17h15.2"/>', 1.9),
trash: sfS('<path d="M4.4 6.6h15.2M9.4 6.6V5.1c0-.9.7-1.6 1.6-1.6h2c.9 0 1.6.7 1.6 1.6v1.5"/><path d="M6.4 6.6l.8 12.1c.1 1.1 1 1.9 2 1.9h5.6c1 0 1.9-.8 2-1.9l.8-12.1M10.1 10.4v6.4M13.9 10.4v6.4"/>', 1.8),
gear: sfS('<path d="M18.94 10.10 L21.26 10.38 L21.26 13.62 L18.94 13.90 L18.25 15.57 L19.69 17.41 L17.41 19.69 L15.57 18.25 L13.90 18.94 L13.62 21.26 L10.38 21.26 L10.10 18.94 L8.43 18.25 L6.59 19.69 L4.31 17.41 L5.75 15.57 L5.06 13.90 L2.74 13.62 L2.74 10.38 L5.06 10.10 L5.75 8.43 L4.31 6.59 L6.59 4.31 L8.43 5.75 L10.10 5.06 L10.38 2.74 L13.62 2.74 L13.90 5.06 L15.57 5.75 L17.41 4.31 L19.69 6.59 L18.25 8.43Z"/><circle cx="12" cy="12" r="3.1"/>', 1.6),
link: sfS('<path d="M10.4 13.6a3.7 3.7 0 0 0 5.2 0l3-3a3.7 3.7 0 0 0-5.2-5.2l-1.3 1.3"/><path d="M13.6 10.4a3.7 3.7 0 0 0-5.2 0l-3 3a3.7 3.7 0 0 0 5.2 5.2l1.3-1.3"/>', 1.9),
down: sfS('<path d="M12 4.4v15M6.3 13.7l5.7 5.7 5.7-5.7"/>', 1.9),
dumbbell: sfF('<rect x="1.8" y="9.1" width="2.7" height="5.8" rx="1.2"/><rect x="4.9" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="8" y="10.9" width="8" height="2.2" rx=".6"/><rect x="15.8" y="6.6" width="3.3" height="10.8" rx="1.5"/><rect x="19.5" y="9.1" width="2.7" height="5.8" rx="1.2"/>'),
list: sfS('<path d="M9.2 6.6h10.6M9.2 12h10.6M9.2 17.4h10.6"/>', 1.9).replace("</svg>", '<g fill="currentColor"><circle cx="4.9" cy="6.6" r="1.4"/><circle cx="4.9" cy="12" r="1.4"/><circle cx="4.9" cy="17.4" r="1.4"/></g></svg>'),
addEx: sfS('<path d="M4.2 6.4h12.6M4.2 11.6h9M4.2 16.8h6M17.6 13.6v7.2M14 17.2h7.2"/>', 1.9),
restart: sfS('<path d="M19.1 12A7.1 7.1 0 1 1 12 4.9"/>', 2.1).replace("</svg>", '<path fill="currentColor" d="M15.3 4.9l-4.1-2.9v5.8z"/></svg>'),
chev: sfS('<path d="M9.2 5.4l6.6 6.6-6.6 6.6"/>', 2.1),
back: sfS('<path d="M14.8 5.4L8.2 12l6.6 6.6"/>', 2.3),
chevD: sfS('<path d="M5.4 9.2l6.6 6.6 6.6-6.6"/>', 2.1),
share: sfS('<path d="M12 14.6V3.6M8.2 7.2L12 3.4l3.8 3.8"/><path d="M8.6 10H7.2c-1.2 0-2.2 1-2.2 2.2v6.6c0 1.2 1 2.2 2.2 2.2h9.6c1.2 0 2.2-1 2.2-2.2v-6.6c0-1.2-1-2.2-2.2-2.2h-1.4"/>', 1.8),
undo: sfS('<path d="M8.8 14.6L4.4 10.2l4.4-4.4"/><path d="M4.6 10.2h9.6a5.6 5.6 0 0 1 0 11.2h-3.4"/>', 1.9),
dup: sfS('<rect x="8.4" y="8.4" width="11.6" height="11.6" rx="2.4"/><path d="M15.6 8.4V6.4c0-1.3-1.1-2.4-2.4-2.4H6.4C5.1 4 4 5.1 4 6.4v6.8c0 1.3 1.1 2.4 2.4 2.4h2"/>', 1.8),
flag: sfS('<path d="M5.6 21V4.4"/><path d="M5.6 4.6c4.2-1.8 6.6 1.8 12.6 0v9.6c-6 1.8-8.4-1.8-12.6 0"/>', 1.8),
target: sfS('<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="5"/>', 1.8).replace("</svg>", '<circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>'),
stopwatch: sfS('<circle cx="12" cy="13.4" r="7.6"/><path d="M12 13.4V9.2M9.8 2.8h4.4M18 6.8l1.3-1.3"/>', 1.8),
up: sfS('<path d="M12 19.6v-15M6.3 10.3L12 4.6l5.7 5.7"/>', 2.4),
dn: sfS('<path d="M12 4.4v15M6.3 13.7l5.7 5.7 5.7-5.7"/>', 2.4),
eye: sfS('<path d="M2.6 12C4.7 7.7 8 5.6 12 5.6s7.3 2.1 9.4 6.4c-2.1 4.3-5.4 6.4-9.4 6.4S4.7 16.3 2.6 12z"/><circle cx="12" cy="12" r="3.1"/>', 1.8),
eyeOff: sfS('<path d="M2.6 12C4.7 7.7 8 5.6 12 5.6s7.3 2.1 9.4 6.4c-2.1 4.3-5.4 6.4-9.4 6.4S4.7 16.3 2.6 12z"/><circle cx="12" cy="12" r="3.1"/><path d="M4 3.8l16 16.4"/>', 1.8),
minimize: sfS('<path d="M5.4 9.2l6.6 6.6 6.6-6.6"/>', 2.2),
stack: sfS('<path d="M12 3.6l8.4 4.4L12 12.4 3.6 8z"/><path d="M3.6 12.2l8.4 4.4 8.4-4.4M3.6 16.2l8.4 4.4 8.4-4.4"/>', 1.8)
};
Object.assign(IWI, { pause: SF.pause, play: SF.play, skip: SF.skip, next: SF.chev, resume: SF.restart, x: SF.x, drop: SF.down, plus: SF.plus, swap: SF.swap,
target: SF.target, info: SF.info, dup: SF.dup, trash: SF.trash, list: SF.list, flag: SF.flag, gear: SF.gear, menu: SF.menu, fire: SF.flame, ss: SF.link, mini: SF.minimize });
Object.assign(IWI2, { hist: SF.hist, note: SF.note, rest: SF.stopwatch, rec: SF.trophy, back: SF.back, wave: SF.flame });
Object.assign(IWI3, { resume: SF.restart, all: SF.list, end: SF.x, last: SF.cal, goal: SF.target, chev: SF.chev, dots: SF.dots, plus: SF.plus, clock: SF.stopwatch, stack: SF.stack });
Object.assign(IWI19, { up: SF.up, dn: SF.dn });
Object.assign(IWNT, { undo: SF.undo, share: SF.share, more: SF.dots });
Object.assign(W5I, { plus: SF.plus, play: SF.play, hist: SF.hist, cal: SF.cal, swap: SF.swap });
Object.assign(W7SF, { dumbbell: SF.dumbbell, addc: SF.addEx, list: SF.list, cycle: SF.cal });
Object.assign(I, { more: SF.dots, plus: SF.plus, cal: SF.cal, back: SF.back, x: SF.x, tick: SF.check, menu: SF.menu, trash: SF.trash, pause: SF.pause, play: SF.play,
info: SF.info, hist: SF.hist, swap: SF.swap, ss: SF.link, dup: SF.dup, flag: SF.flag, gear: SF.gear, pencil: SF.note, fire: SF.flame, clock: SF.stopwatch });
(() => { const b = document.querySelector("#sheet .shd .ib"); if (b && b.dataset.a === "sheetBack") b.innerHTML = SF.back; })();
{ const _vl21 = vLog; vLog = function () { let h = _vl21.apply(this, arguments);
if (typeof h !== "string") return h; const s = activeSession();
h = h.replace(/<span id="clock">[^<]*<\/span>/, '<span id="iwclk">' + (s ? iwHund(elapsed(s)) : "00:00.00") + "</span>");
return h; }; }
let IWCK = 0;
function iwClk() { const el = document.getElementById("iwclk"), s = el && activeSession(); if (!s || document.hidden) { IWCK = 0; return; }
const at = performance.now(), e0 = elapsed(s), run = !pauseOf(s).at, f = now => { if (!el.isConnected || document.hidden) { IWCK = 0; return void setTimeout(iwClkGo, 0); }
const t = iwHund(e0 + (run ? now - at : 0)); if (el.textContent !== t) el.textContent = t; if (now - at > 400) return iwClk(); IWCK = requestAnimationFrame(f); }; IWCK = requestAnimationFrame(f); }
function iwClkGo() { if (!IWCK && document.getElementById("iwclk")) iwClk(); }
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); iwClkGo(); return r; }; }
document.addEventListener("visibilitychange", iwClkGo);
const IWPZC = { chest: "#FF375F", back: "#7D86FF", legs: "#FFCC33" };
{ const _ps21 = iwPauseSheet; iwPauseSheet = function () { const r = _ps21.apply(this, arguments); const s = activeSession();
const b = document.querySelector("#sheet .pz-go"); if (b && s) b.style.setProperty("--pzc", IWPZC[iwKind(s, Math.max(0, Math.min(s.items.length - 1, LOGI)))] || "#FFCC33");
return r; }; }
{ const _os21 = openSheet; openSheet = function (title, sub, html, opts) { const nm = (opts && opts.name) || title;
document.body.classList.toggle("pzgray", nm === "iwpause"); return _os21.apply(this, arguments); }; }
{ const _cs21 = closeSheet; closeSheet = function () { document.body.classList.remove("pzgray"); return _cs21.apply(this, arguments); }; ACT.closeSheet = closeSheet; }
function vIwRec() {
const P = PAGE, ex = getEx(P.ex) || { n: P.ex }, bw = ex.eq === "bw", C = P.k ? IWC[P.k] : IWTEAL, { H, demo } = iwHistAll(P.ex);
let h = '<div class="r9 r21" style="--c1:' + C[0] + ";--c2:" + C[1] + '"><div class="r9-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + IWI2.back + "</button><h1>" + esc(iwNmS(ex.n, 22)) + "</h1><span></span></div>";
h += '<h2 class="r9-tt">Records' + (demo ? IWSAMP : "") + "</h2>";
if (!H.length) return h + '<p class="r9-no">No PR yet. Your first workout sets it.</p></div>';
const S = iwRecStats(H, bw), pr = bw ? S.mr : S.hv, t = iwDT(pr.d);
const day = N4WD[t.getDay()] + ", " + t.getDate() + " " + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "");
h += '<div class="r21-c"><span class="r21-k">PR</span><b class="r21-v">' + (bw ? pr.reps + "<small> reps</small>" : fmtKg(pr.kg) + "<small> kg</small><u>×</u>" + pr.reps + "<small> reps</small>") + "</b>"
+ '<div class="r21-d">' + iwDTile(pr.d) + '<span><b>' + day + "</b><i>" + iwAgo(pr.d).replace(/^./, c => c.toUpperCase()) + "</i></span></div></div>";
return h + "</div>";
}
{ const _pm21 = paintMini; paintMini = function () { const r = _pm21.apply(this, arguments);
const e = document.querySelector("#mini .m19-i.e"), s = activeSession(); if (e && s) { const cool = pickLogi(s) >= s.items.length; e.innerHTML = cool ? iwCoolHd(s) : iwWarmFig(s); e.classList.toggle("cool", cool);
const k = iwKind(s, cool ? s.items.length - 1 : 0), C = IWC[k] || IWTEAL; e.style.setProperty("--p1", C[1]); e.style.setProperty("--p2", C[2]); }
return r; }; }
const IWMID = ["note", "iwlast", "Swap", "iwrecs"];
{ const _os22 = openSheet; openSheet = function (title, sub, html, opts) {
const nm = (opts && opts.name) || title, r = _os22.apply(this, arguments);
$("#sheet").classList.toggle("mid", IWMID.includes(nm)); return r; }; }
{ const _cs22 = closeSheet; closeSheet = function () { $("#sheet").classList.remove("mid"); return _cs22.apply(this, arguments); }; ACT.closeSheet = closeSheet; }
{ const _kn22 = ACT.kpNote; ACT.kpNote = function () { const r = _kn22.apply(this, arguments); const p = document.querySelector("#sheet .nt20-p"); if (p) p.remove(); return r; }; }
ACT.iwRec = el => {
const s = activeSession(); if (!s) return; const i = +el.dataset.i, it = s.items[i], ex = getEx(it.ex) || { n: it.ex }, bw = ex.eq === "bw", C = IWC[iwKind(s, i)] || IWTEAL, { H } = iwHistAll(it.ex);
let h = '<div class="iw-sheet r22" style="--c1:' + C[0] + ";--c2:" + C[1] + '">';
if (!H.length) h += '<p class="r22-no">No PR yet. Your first workout sets it.</p>';
else { const S2 = iwRecStats(H, bw), pr = bw ? S2.mr : S2.hv, t = iwDT(pr.d);
const day = N4WD[t.getDay()] + ", " + t.getDate() + " " + N4MON[t.getMonth()] + (t.getFullYear() !== new Date().getFullYear() ? " " + t.getFullYear() : "");
h += '<div class="r21-c"><span class="r21-k">PR</span><b class="r21-v">' + (bw ? pr.reps + "<small> reps</small>" : fmtKg(pr.kg) + "<small> kg</small><u>×</u>" + pr.reps + "<small> reps</small>") + "</b>"
+ '<div class="r21-d">' + iwDTile(pr.d) + "<span><b>" + day + "</b><i>" + iwAgo(pr.d).replace(/^./, c => c.toUpperCase()) + "</i></span></div></div>"; }
openSheet("Records", iwNmS(ex.n || "", 30), h + "</div>", { ios: true, name: "iwrecs" });
};
const IWSET22 = [["vibe", "Vibration", "A light tap when you tick a set", true], ["cdBeep", "Countdown Sound", "Three beeps, then Go, before you start", true],
["ssScroll", "Superset Auto-Scroll", "Go to the paired exercise after each set", true], ["autoNext", "Auto Next", "Move on when every set is done", true],
["keepAlive", "Keep Screen On", "During a workout", true]];
ACT.iwSettings = () => {
const s = activeSession(), vol = S.settings.vol == null ? 1 : S.settings.vol;
let h = '<p class="iw-cap s22">Sound</p><div class="iw-seg s22">' + [["0", "Off"], ["0.35", "Soft"], ["0.6", "Normal"], ["1", "Loud"]].map(([v, n]) => '<button class="' + (Math.abs(vol - +v) < 0.01 ? "on" : "") + '" data-a="iwSetVol22" data-v="' + v + '">' + n + "</button>").join("") + "</div>";
h += '<div class="iw-mg">' + IWSET22.map(r => { const on = setOn(r[0], r[3]); return '<button class="iw-mr sw8" data-a="iwSetTog" data-k="' + r[0] + '" data-def="' + (r[3] ? 1 : 0) + '"><span class="m"><b>' + r[1] + "</b><span>" + r[2] + '</span></span><i class="tg8' + (on ? " on" : "") + '"><i></i></i></button>'; }).join("") + "</div>";
openSheet("Settings", "", '<div class="iw-sheet iw8" style="' + (s ? iwVars(s) : "") + '">' + h + "</div>", { ios: true, name: "iwset" });
};
ACT.iwSetVol22 = el => { addEvent("settings.upserted", { vol: +el.dataset.v }); if (+el.dataset.v) beep(); ACT.iwSettings(); };
{ const _hp22 = haptic; haptic = function () { if (!setOn("vibe", true)) return; return _hp22.apply(this, arguments); }; }
{ const _cd22 = cdTone; cdTone = function () { if (!setOn("cdBeep", true)) return; return _cd22.apply(this, arguments); }; }
(() => { const vv = window.visualViewport; if (!vv) return;
const fit = () => { const sh = $("#sheet"); if (!sh) return; const kb = Math.max(0, innerHeight - vv.height - vv.offsetTop);
const up = sh.classList.contains("mid") && kb > 80; sh.style.bottom = up ? kb + "px" : "";
if (up) { const h = Math.max(170, Math.min(innerHeight * .75 - kb, vv.height - 16)) + "px"; sh.style.setProperty("height", h, "important"); sh.style.setProperty("max-height", h, "important"); sh.__kb23 = 1; }
else if (sh.__kb23) { sh.style.removeProperty("height"); sh.style.removeProperty("max-height"); sh.__kb23 = 0; } };
vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); })();
function iwStrGeo(S2) { const { T, Bm, Lx, Rx } = IWCH, n = S2.V.length, all = S2.V.concat(S2.AV), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(1, (hi - lo) * .18), mn = lo - pad, mx = hi + pad;
return { n, X: k => Lx + k * (Rx - Lx) / Math.max(1, n - 1), Y: v => T + (1 - (v - mn) / (mx - mn)) * (Bm - T) }; }
{ const _st22 = iwStrength; iwStrength = function () {
let h = _st22.apply(this, arguments); const S2 = IWSTR; if (!S2) return h;
const G = iwStrGeo(S2); let pk = 0; S2.V.forEach((v, k) => { if (v >= S2.V[pk]) pk = k; });     // the latest workout that reached the PR
const prDot = '<circle class="sprd" cx="' + G.X(pk).toFixed(1) + '" cy="' + G.Y(S2.V[pk]).toFixed(1) + '" r="3.4" fill="#30D158" stroke="#1C1C1E" stroke-width="1.6"/>';
const avDot = '<circle class="savd" r="4.2" fill="#E5E5EA" stroke="#1C1C1E" stroke-width="2" style="opacity:0"/>';
h = h.replace(/(<div class="sch" id="sch">[\s\S]*?)<\/svg>/, "$1" + prDot + avDot + "</svg>");
h = h.replace('<div class="sch" id="sch">', '<div class="st-date" id="s3d" aria-live="polite"></div><div class="sch" id="sch">');
return h; }; }
{ const _sb22 = iwScrubBind; iwScrubBind = function () {
const box = document.getElementById("sch"), fresh = box && !box._sb; _sb22.apply(this, arguments); if (!fresh || !IWSTR) return;
const S2 = IWSTR, G = iwStrGeo(S2), svg = box.querySelector("svg"), avd = svg.querySelector(".savd"), d = $("#s3d"), b = $("#s3b"), u = "<small>" + S2.U + "</small>";
const at = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * IWCH.W; return Math.max(0, Math.min(G.n - 1, Math.round((x - IWCH.Lx) / ((IWCH.Rx - IWCH.Lx) / Math.max(1, G.n - 1))))); };
let on = false;
const show = e => { const k = at(e); if (d) { d.textContent = S2.DT[k]; d.classList.add("on"); }
const l = $("#s3l"); if (l) l.textContent = "That day";
if (IWSTRAV) { avd.setAttribute("cx", G.X(k).toFixed(1)); avd.setAttribute("cy", G.Y(S2.AV[k]).toFixed(1)); avd.style.opacity = "1"; if (b) b.innerHTML = S2.f(S2.AV[k]) + u; } };
const end = () => { on = false; if (d) d.classList.remove("on"); avd.style.opacity = "0"; if (b) b.innerHTML = S2.f(S2.mean) + u; };
box.addEventListener("pointerdown", e => { on = true; show(e); });
box.addEventListener("pointermove", e => { if (on || e.pointerType === "mouse") show(e); });
["pointerup", "pointercancel", "pointerleave"].forEach(ev => box.addEventListener(ev, end));
}; }
function iwSumData(s) {
const sets = sessionSets(s.id), by = {}; sets.forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
const order = s.items ? s.items.map(it => it.ex).filter(x => by[x]) : []; Object.keys(by).forEach(x => { if (!order.includes(x)) order.push(x); });
const mus = {}; let vol = 0, reps = 0; const prs = [];
const ex = order.map(id => { const e = getEx(id) || { n: id }, bw = e.eq === "bw", L = by[id].sort((a, b) => a.idx - b.idx);
L.forEach(z => { vol += (z.kg || 0) * (z.reps || 0); reps += z.reps || 0; const m = tagsOf(id)[0]; if (m) mus[m] = (mus[m] || 0) + 1; });
const top = L.reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b, L[0]);
const past = histFor(id, s.id).filter(x => x.d <= s.d); let pr = false;
if (past.length) { const pb = past.flatMap(x => x.sets).reduce((b, z) => (bw ? z.reps > b.reps : ((z.kg || 0) > (b.kg || 0) || ((z.kg || 0) === (b.kg || 0) && z.reps > b.reps))) ? z : b);
pr = bw ? top.reps > pb.reps : (top.kg || 0) > (pb.kg || 0) || ((top.kg || 0) === (pb.kg || 0) && top.reps > pb.reps); }
if (pr) prs.push({ id, n: e.n, top, bw });
return { id, n: e.n, sets: L.length, top, bw, pr }; });
const ms = sesTime(s).ms;   // 15.39: from the first set to the last
const plan = (s.items || []).reduce((a, it) => a + (it.n || 0), 0);
return { sets: sets.length, vol, reps, ex, prs, mus, ms, plan, score: plan ? Math.min(1, sets.length / plan) : 1 };
}
const iwTime = iso => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(" ", "").toLowerCase();
ACT.wsDone = () => { if (STACK.length) return ACT.pageBack(); PAGE = null; STACK = []; TAB = "dashboard"; render(); };   // opened from a list: back to it
{ const _rp22 = renderPage; renderPage = function () { const r = _rp22.apply(this, arguments);
if (PAGE && PAGE.kind === "wsum") { const pg = $("#page"); pg.innerHTML = vWSum(PAGE.id);
pg.scrollTop = 0; }
return r; }; }
{ const _fn22 = finishNow; finishNow = function () { const s = activeSession(); const id = s && s.id; _fn22.apply(this, arguments); if (id && S.sessions[id]) { PAGE = null; STACK = []; openPage({ kind: "wsum", id }); } }; }
const WLLOW = ["Glutes", "Quads", "Hamstrings", "Adductors", "Calves"];
function wlBodies(s) {
const lit = {}; sessionSets(s.id).forEach(x => { const m = ((typeof FOCUS !== "undefined" && FOCUS[x.exId]) || tagsOf(x.exId))[0], k = LV_W5M[m] || m; lit[k] = 1; });
const on = Object.keys(lit).filter(m => W5VIEW.front.includes(m) || W5VIEW.back.includes(m)); if (!on.length) return { h: "", c: "none" };
const low = on.some(m => WLLOW.includes(m)), up = on.some(m => !WLLOW.includes(m) && m !== "Abs" && m !== "Obliques" && m !== "Lower Back" && m !== "Neck");
const view = v => '<div class="wl-b"><img alt="" decoding="sync" src="pictures/body/' + v + '-dark.webp">' + W5VIEW[v].filter(m => lit[m]).map(m => { const u = "url(" + w5mk(v, m) + ")";
return '<i style="background-image:url(pictures/body/' + v + "-lit.webp);-webkit-mask-image:" + u + ";mask-image:" + u + '"></i>'; }).join("") + "</div>";
return { h: view("front") + view("back"), c: low && !up ? "low" : low ? "all" : "up" };
}
function wlShown(L, x) { if (L.length <= 3) return L.map(() => true); const b = L.findIndex(z => z.id === x.top.id); return L.map((_, i) => b > 2 ? i < 2 || i === b : i < 3); }
function wlSets(L, e, x) {
const on = wlShown(L, x);
return '<span class="wl-ss">' + L.map((z, i) => {
const r = (z.reps || 0) + (z.p ? "+" + z.p : ""), kg = z.kg && e.eq !== "bw", t = z.id === x.top.id && (L.length > 1 || x.pr), c = (t ? "t" : "") + (on[i] ? "" : " h");
return "<i" + (c ? ' class="' + c.trim() + '"' : "") + "><b>" + (kg ? fmtKg(z.kg) + "<small>kg</small>" : r) + "</b><span>" + (kg ? r + (e.t ? " sec" : r === "1" ? " rep" : " reps") : e.t ? "sec" : r === "1" ? "rep" : "reps") + "</span></i>"; }).join("") + "</span>";
}
function wlSky(t, c) {
const q = n6sun(t), v = n6skyVars(N6SKY.page, q), up = c === "up", night = q.alt < -4, h = night ? 0 : n6cl(Math.sin(Math.max(0, q.alt) * Math.PI / 180) / Math.sin(q.top * Math.PI / 180));
const right = night ? q.n > .5 : q.pm, mid = up && !night && h > .8, lo = up ? 214 : 306, hi = up ? 170 : 190, r = mid ? 25 : 44 - 12 * h, x = mid ? 50 : (right ? 100 : 0) + (right ? -1 : 1) * (night ? 11 : up ? 16 : 15.5 + 1.5 * h), y = mid ? 132 : night ? (up ? 172 : 210) : lo - (lo - hi) * h;
Object.assign(v, { "--x": x + "%", "--mx": x + "%", "--y": y.toFixed(0) + "px", "--my": y.toFixed(0) + "px", "--r": r.toFixed(0) + "px", "--gr": (r * 2).toFixed(0) + "px", "--h": "999px" });
return '<div class="n6-sky n6-fix n6-swl n6-on" style="' + n6st(v) + '"><div class="n6-air"><u></u><b>' + N6STARS.page.map(p => '<i style="left:' + p[0] + "%;top:" + p[1] + "%;width:" + p[2] + "px;height:" + p[2] + 'px"></i>').join("") + '</b><i class="n6-ml" style="--lt:' + n6halo(q, 26) + '"></i><i class="n6-sun"></i>' + n6moon(26, q.moon, q.south) + "</div></div>";
}
const wlStage = (s, B) => !B.h ? '<div class="wl-bs none"></div>' : '<div class="wl-st">' + wlSky(new Date(sesTime(s).a || s.d + "T08:00:00").getTime(), B.c) + '<div class="wl-bs sh ' + B.c + '" aria-hidden="true">' + B.h + '</div><div class="wl-bs ' + B.c + '">' + B.h + "</div></div>";
const wlMoreT = n => "+" + n + (n === 1 ? " set" : " sets"), wlMore = L => L.length > 3 ? '<span class="wl-mo" role="button" data-a="wlmore" data-n="' + (L.length - 3) + '">' + wlMoreT(L.length - 3) + "</span>" : "";
ACT.wlmore = el => { const x = el.closest(".wl-x"), o = x.classList.toggle("op"); haptic(); el.textContent = o ? "Less" : wlMoreT(+el.dataset.n); };
function vWLog(id) {
const s = S.sessions[id]; if (!s) return "";
const kind = iwKindDk(s.dayKey) || iwKind(s, 0), C = IWC[kind] || IWTEAL, D = iwSumData(s), dt = iwDT(s.d), B = wlBodies(s), by = {};
sessionSets(s.id).forEach(x => (by[x.exId] = by[x.exId] || []).push(x));
const T = sesTime(s), ap = t => String(t || "").replace(/\s*([ap]m)$/i, (_, q) => " " + q.toUpperCase()), t1 = ap(iwTime(T.a)), t2 = ap(iwTime(T.b)), when = t1 && t2 && t1 !== t2 ? (t1.slice(-2) === t2.slice(-2) ? t1.slice(0, -2).trim() : t1) + " to " + t2 : t1 || "";
const num = (l, v, u) => "<div><span>" + l + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>", list = D.ex.filter(x => (by[x.id] || []).length);
let h = '<div class="wl kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + '"><div class="wl-nav"><button class="gl8 sm" data-a="pageBack" aria-label="Back">' + SF.back + '</button><b>' + N4WD[dt.getDay()] + " " + dt.getDate() + " " + N4MON[dt.getMonth()].slice(0, 3) + "</b></div>"
+ wlStage(s, B)
+ '<div class="wl-hd"><h1>' + esc((s.name || "Workout").split(" + ").map(p => p.replace(/ /g, "\u00a0")).join("\u00a0+ ")) + "</h1><span>" + N4WD[dt.getDay()] + " " + dt.getDate() + " " + N4MON[dt.getMonth()] + (when ? "<br>" + when : "") + "</span></div>"
+ '<div class="wl-n">' + num("Workout time", sesMins(s), "min") + (D.vol ? num("Volume", iwNum(D.vol), "kg") : num("Reps", iwNum(D.reps), "")) + num("Sets", D.sets, "") + num("Exercises", list.length, "") + '</div><h2 class="wl-h2">Exercises</h2><div class="wl-l">';
list.forEach(x => {
const L = by[x.id].sort((a, b) => a.idx - b.idx), e = getEx(x.id) || {};
h += '<button class="wl-x" data-a="n4exd" data-k="' + kind + '" data-i="' + esc(x.id) + '" data-x="' + esc(x.n) + '"><span class="wl-r"><img alt="" decoding="sync" src="' + exThumbSrc(x.id) + '"><b>' + esc(x.n) + "</b>" + wlMore(L) + N4CHV + "</span>" + wlSets(L, e, x) + "</button>";
});
return h + '</div><div class="w23-end"></div></div>';
}
function wlNav() {
const pg = $("#page"), n = $("#page .wl-nav"), h = $("#page .wl-hd"); if (!n || !h) return;
const y = pg.scrollTop; n.classList.toggle("sc", y > 4); n.classList.toggle("tt", h.getBoundingClientRect().bottom < n.firstChild.getBoundingClientRect().bottom);
}
document.addEventListener("scroll", e => { if (PAGE && PAGE.kind === "wlog" && e.target === $("#page")) wlNav(); }, { passive: true, capture: true });
ACT.wlogOpen = el => { haptic(); openPage({ kind: "wlog", id: el.dataset.id }); };
{ const _rp23 = renderPage; renderPage = function () { const r = _rp23.apply(this, arguments);
if (PAGE && PAGE.kind === "wlog") { const pg = $("#page"); pg.innerHTML = vWLog(PAGE.id); wlNav(); }
return r; }; }
function vWSum(id) {
const s = S.sessions[id]; if (!s) return "";
const D = iwSumData(s), kind = iwKindDk(s.dayKey) || iwKind(s, 0), C = IWC[kind] || IWTEAL, art = typeof w7img === "function" && s.dayKey ? w7img(s.dayKey) : "";
const dt = iwDT(s.d), day = dt.getDate() + " " + N4MON[dt.getMonth()] + " " + dt.getFullYear();
const t = Math.max(0, Math.round(D.ms / 1000)), hms = Math.floor(t / 3600) + ":" + pad2(Math.floor(t / 60) % 60) + ":" + pad2(t % 60);
const T = sesTime(s), w1 = iwTime(T.a), w2 = iwTime(T.b), when = w1 === w2 ? w1 : (w1.slice(-2) === w2.slice(-2) ? w1.slice(0, -2) : w1) + "–" + w2;
const cell = (lab, v, u) => '<div><span>' + lab + "</span><b>" + v + (u ? "<small>" + u + "</small>" : "") + "</b></div>";
const legs = kind === "legs";
return '<div class="w26 kd-' + kind + '" style="--d1:' + C[0] + ";--d2:" + C[1] + ";--d3:" + C[2] + '">'
+ '<div class="w26-bar"><button class="w26-b" data-a="wsDone" aria-label="Close">' + SF.x + '</button><button class="w26-b" data-a="wsShare" data-id="' + s.id + '" aria-label="Share">' + SF.share + "</button></div>"
+ '<div class="w26-hero' + (legs ? " l" : "") + '">' + (art ? '<img class="w26-art" alt="" src="' + art + '" decoding="sync">' : "") + "</div>"
+ '<div class="w26-card"><span class="w26-k">Strength Training</span><h1>' + esc(s.name) + '</h1><span class="w26-when">' + day + ", " + when + "</span>"
+ '<div class="w26-grid">' + cell("Workout Time", hms) + cell("Volume", iwNum(D.vol), "KG") + cell("Sets", D.sets)
+ cell("Reps", iwNum(D.reps)) + cell("Exercises", D.ex.length) + cell(D.prs.length === 1 ? "New PR" : "New PRs", D.prs.length) + "</div></div>"
+ '<div class="w23-end"></div></div>';
}
ACT.wsShare = async el => {
const s = S.sessions[el.dataset.id]; if (!s) return; haptic();
const D = iwSumData(s), dt = iwDT(s.d), t = Math.max(0, Math.round(D.ms / 1000));
const tx = s.name + "\n" + dt.getDate() + " " + N4MON[dt.getMonth()] + " " + dt.getFullYear() + "\n"
+ "Workout Time " + Math.floor(t / 3600) + ":" + pad2(Math.floor(t / 60) % 60) + ":" + pad2(t % 60) + "\nVolume " + iwNum(D.vol) + " kg\nSets " + D.sets + "\nReps " + iwNum(D.reps)
+ "\nExercises " + D.ex.length + "\nNew PRs " + D.prs.length;
try { if (navigator.share) await navigator.share({ title: s.name, text: tx }); else if (navigator.clipboard) { await navigator.clipboard.writeText(tx); toast("Copied"); } } catch (_) {}
};
const IWTRUMP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><mask id="iwtrm" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff" stroke="none"/><rect x="2.85" y="7.65" width="11" height="13.4" rx="2.7" transform="rotate(-5 8.35 14.35)" fill="#000" stroke="none"/></mask><g mask="url(#iwtrm)"><rect x="11.55" y="3.15" width="9.7" height="13.1" rx="2.6" transform="rotate(7 16.4 9.7)"/></g><rect x="2.85" y="7.65" width="11" height="13.4" rx="2.7" transform="rotate(-5 8.35 14.35)"/></svg>';
ACT.iwTrump = () => { haptic(); closeSheet(); toast("Trump Card is coming soon"); };
if (!NF_DEMO) {
iwLong = function () { return []; };
iwHistAll = function (exId) {
const s = activeSession(), H = histFor(exId, s ? s.id : undefined).map(x => ({ d: x.d, sets: x.sets }));
if (s) { const now = sessionSets(s.id).filter(x => x.exId === exId); if (now.length) H.push({ d: s.d || iwISO(new Date()), sets: now, today: 1 }); }
return { H, demo: false };
};
iwSample = function (s, it) {
const T0 = iwISO(new Date()), H = histFor(it.ex, s.id).filter(x => x.d <= T0), r = H[H.length - 1];
if (r) return [{ d: r.d, sets: r.sets }, { d: r.d, sets: r.sets }];
const z = { d: T0, sets: [{ kg: 0, reps: 0, rir: null }] }; return [z, z];
};
{ const _st27 = iwStrength; iwStrength = function () { const h = _st27.apply(this, arguments);
return IWSTR && IWSTR.V.every(v => !v) ? h.replace('class="iw-card iw-str', 'class="iw-card iw-str st0') : h; }; }
}
let N6IDS = null, N6SMP = false;                   // draw these cards instead of his own, with example numbers where he has none
const n6C = (k, act, t, sub, inner, more) => '<a class="n4-card n4-mini n4-ins ' + k + '" ' + act + '><b class="n4-ct">' + t + "</b>" + N4CHV + '<span class="n4-cs">' + sub + "</span>" + inner + (more || "") + "</a>";
const n6n = (v, u) => '<b class="n4-big n4-cc">' + v + (u ? "<small>" + u + "</small>" : "") + "</b>";
const n6hm = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + "<small>h</small> " + m % 60 + "<small>m</small>"; };
const n6no = t => n6n("--") + '<span class="n6-no">' + t + "</span>";
const n6go = k => 'data-a="n4go" data-k="' + k + '"';
const N6SW = [7420, 5210, 8130, 6890, 6240, 7010, 5830], N6SL = [7.4, 6.8, 7.9, 6.5, 7.2, 7.6, 7];
const n6wk = f => { const wk = n4thisWeek(), ti = wk.indexOf(N4TODAY); return n4wkmini(wk.map((d, i) => i > ti ? 0 : f(d, i)), ti); };
function n6next() {
const T = N4REAL, q = typeof brainQueue === "function" ? brainQueue(T, 9) : [], done = (N4DAY[T] || {}).s > 0;
for (let i = done ? 1 : 0; i < q.length; i++) if (q[i] && DAYS[q[i]]) return { dk: q[i], when: i === 0 ? "Today" : i === 1 ? "Tomorrow" : N4WD[n4dt(n4add(T, i)).getDay()] };
return null;
}
const n6lifts = () => { const L = w5data().lifts || {}; return Object.keys(L).filter(id => L[id] > 1).sort((a, b) => ((getEx(b) || {}).kind === "c") - ((getEx(a) || {}).kind === "c") || L[b] - L[a]); };   // the big lifts first
function n6lift(c) { const all = n6lifts(); return c.lift && all.includes(c.lift) ? c.lift : all[0] || null; }
let N6LG = 0;
function n6line(V) {
const gid = "n6lg" + N6LG++;
const lo = Math.min(...V), hi = Math.max(...V), d = Math.max(hi - lo, hi * .04, 1), P = V.map((v, i) => [2 + i * 134 / (V.length - 1), hi - lo < 1e-6 ? 30 : 52 - (v - lo) / d * 44]), p = n4smooth(P);
return '<svg class="n6-ln" viewBox="0 0 138 64" preserveAspectRatio="none"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--c)" stop-opacity=".26"/><stop offset="1" stop-color="var(--c)" stop-opacity="0"/></linearGradient></defs><path d="' + p + ' L136 64 L2 64 Z" fill="url(#' + gid + ')"/><path d="' + p + '" fill="none" stroke="var(--c)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
}
const N6CARD = {
steps() {
const st = d => (N4DAY[d] || {}).st || 0, has = Object.keys(N4DAY).some(d => N4DAY[d].st > 0), k = "n4-k-steps", a = n6go("n4steps");
if (!has && N6SMP) return n6C(k, a, "Steps", "Today", n6n("6,240"), n6wk((d, i) => N6SW[i]));
return has ? n6C(k, a, "Steps", "Today", n6n(n4n(st(N4TODAY))), n6wk(st)) : n6C(k, a, "Steps", "Today", n6no("Shows up here once your steps are linked"));
},
sleep() {
const k = "n4-k-sleep", a = n6go("n4sleep"), wk = n4thisWeek(), v = n4sleep(N4TODAY), has = v > 0 || wk.some(d => n4sleep(d) > 0);
if (!has && N6SMP) return n6C(k, a, "Sleep", "Last night", n6n(n6hm(7.2)), n6wk((d, i) => N6SL[i]));
return has ? n6C(k, a, "Sleep", "Last night", n6n(v ? n6hm(v) : "--"), n6wk(n4sleep)) : n6C(k, a, "Sleep", "Last night", n6no("Shows up here once your Fitbit is linked"));
},
records() {
const r = n4recs()[0], k = "n4-k-rec", card = (kg, n, d) => n6n(kg, "kg") + '<span class="n6-t2">' + n + '</span><span class="n6-t3">' + d + "</span>";
if (!r) return N6SMP ? n6C(k, "", "PRs", "Newest", card("42.5", "Romanian deadlift", "Today, +2.5 kg")) : n6C(k, n6go("n4workouts"), "PRs", "Newest", n6no("Your first record shows up here"));
let pv = 0; (N4XH[r.n] || []).forEach(([d, s]) => { if (d < r.d) s.split(",").forEach(x => { pv = Math.max(pv, +x.split("x")[0]); }); });
return n6C(k, 'data-a="n6recs"', "PRs", "Newest", card(n4fmt(r.kg), esc(r.n), (r.d === N4TODAY ? "Today" : n4dtxt(r.d)) + (pv ? ", +" + n4fmt(r.kg - pv) + " kg" : "")));
},
next() {
const q = n6next(), k = "n4-k-work"; if (!q) return n6C(k, n6go("n4workouts"), "Next up", "Plan", n6no("Your next workout shows up here"));
const P = [DAYS[q.dk].name].concat(DAYS[q.dk].full ? DAYS[q.dk].full.split(" + ").map(x => x.replace(/ [ABC]$/, "")) : []), it = planFor(q.dk), sets = it.reduce((a, x) => a + (x.n || x.sets || 0), 0), pic = { c: "chest", b: "lats", l: "quads" }[LV_KIND(q.dk)] || "chest";
return n6C(k, 'data-a="n6next"', "Next up", q.when, n6n(esc(P[0])) + (P.length > 1 ? '<span class="n6-nx">' + esc(P.slice(1).join(", ")) + "</span>" : ""),
'<img class="n4-bodyc n6-nb" src="pictures/cards/' + pic + '.webp" alt=""><span class="n6-ft">' + lvPl(it.length, "exercise") + "<br>" + lvPl(sets, "set") + "</span>");
},
streak() {
const w = w5data(), need = brainStreakNeed(), W = (w.weeks || []).slice(-12), n = w.streak, box = [...Array(12 - W.length)].map(() => "").concat(W.map((x, i) => x.n >= need ? "y" : i === W.length - 1 ? "t" : ""));
const L = !n && N6SMP ? ["", "", "", "y", "y", "y", "y", "y", "y", "y", "y", "t"] : box;
return n6C("n4-k-work", n6go("n4workouts"), "Streak", "Full weeks in a row", n6n(!n && N6SMP ? 8 : n), '<div class="n6-bx">' + L.map(x => '<i class="' + (x ? "n6-" + x : "") + '"></i>').join("") + "</div>");
},
strength(c) {
const id = n6lift(c), k = "n4-k-rec"; if (!id) return N6SMP ? n6C(k, "", "Strength", "Back squat", n6n("92", "kg"), n6line([80, 81, 84, 84, 87, 86, 90, 92])) : n6C(k, n6go("n4workouts"), "Strength", "Heaviest set", n6no("Do a lift twice and its line starts here"));
const H = iwDays(histFor(id)).filter(x => x.d <= N4TODAY && x.sets.length), bw = iwNoKg(getEx(id), H), all = H.map(x => ({ d: x.d, e: Math.max(...x.sets.map(z => bw ? z.reps || 0 : z.kg || 0)) })), L = all.slice(-10), nm = lvExName(id);
const R30 = all.filter(x => x.d > n4add(N4TODAY, -30)), top = Math.max(...(R30.length ? R30 : L.slice(-1)).map(x => x.e));   // the best of 30 days, the same number its page opens on
return n6C(k, 'data-a="n4exd" data-k="p" data-i="' + esc(id) + '" data-x="' + esc(nm) + '"', "Strength", esc(nm), bw ? n6n(Math.round(top), "reps") : n6n(n4fmt(top), "kg"), n6line(L.map(x => x.e)));
},
goal(c) {
const m = n4wmap(), ks = Object.keys(m).filter(d => d <= N4TODAY).sort(), now = ks.length ? m[ks[ks.length - 1]] : null, g = +c.body.wg, w0 = n4start(c), k = "n4-k-scale";
if ((now == null || !g) && !N6SMP) return n6C(k, n6go(g ? "n4scale" : "n4body"), "Goal weight", "Now", n6no(g ? "Weigh in once and the way to " + n4fmt(g) + " kg starts" : "Set your goal in Body details"));
const N = now == null ? 65.4 : now, G = g || 72, W = w0 || 63, f = G === W ? 1 : Math.max(0, Math.min(1, (N - W) / (G - W))), left = Math.abs(Math.round((G - N) * 10) / 10);
return n6C(k, n6go("n4scale"), "Goal weight", "Now", n6n(N.toFixed(1), "kg"), '<span class="n6-lf">' + (f >= 1 || !left ? "You made it" : n4fmt(left) + " kg to go") + '</span><div class="n6-pb"><i style="width:' + Math.max(4, f * 100).toFixed(1) + '%"></i></div><div class="n6-px"><span>' + n4fmt(W) + "</span><span>" + n4fmt(G) + "</span></div>");
},
};
{ const _cd = n4card; n4card = function (id, c) { if (N6CARD[id]) return N6CARD[id](c || n4c()); let h = _cd.apply(this, arguments);
if (N6SMP) h = h.replace(/(<b class="n4-big n4-cc">)(0|--)(<small|<\/b>)/, "$1" + (id.startsWith("m-") ? 9 : { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 }[id.slice(2)] || 31) + "$3"); return h; }; }
ACT.n6next = () => { const q = n6next(); if (q) openPage({ kind: "preview", dayKey: q.dk, tone: "l" }); };
const N6T = { w: ["#FF5A00", "#FF5A00", "#451D0A"], l: ["#FF5A00", "#FF5A00", "#451D0A"], s: ["#A98BFF", "#8F6BFF", "#2C2446"], x: ["#35D0E6", "#1FB9D0", "#0F3A41"], m: ["#FF6482", "#F4456A", "#4A1D28"], k: ["#FF6482", "#F4456A", "#4A1D28"], p: ["#E6C594", "#D2AC72", "#3F3525"], b: ["#C9CED9", "#9BA3B3", "#2B2E36"] };
Object.assign(IWFROM, N6T); IWTEAL.splice(0, 3, ...N6T.x);
function n6tone(P) {
if (!P) return null; if (P.tone) return P.tone; const k = String(P.kind || "");
if (k === "n4sets") return "s"; if (k === "n4ex") return "x"; if (k === "n4workouts") return "l"; if (k === "n4score") return "w"; if (k === "n4mon") return P.w ? "l" : "s";
if (/^n4(m_|lats|sdelts)/.test(k)) return "m"; if (/^n4(scale|wgrp)/.test(k)) return "k"; if (k === "n4weighin") return "b";
const m = /^n4h_.+__([wlsxmkpb])$/.exec(k); return m ? m[1] : null;
}
let N6FROM = null;                                 // a row on the Profile sheet says which colour its page gets
{ const _hx = iwHxFrom; iwHxFrom = function (el) { return n6tone(PAGE) || N6FROM || _hx.apply(this, arguments); }; }
{ const _op = openPage; openPage = function (p) {
if (p && !p.tone && /^(wlog|preview|n4mon|n4wgrp|n4weighin|n4scale|n4body)$/.test(p.kind)) { const t = PAGE ? n6tone(PAGE) : N6FROM; if (t && (p.kind !== "n4weighin" || t === "k") && (p.kind !== "n4scale" || t === "b")) p.tone = t; }
N6FROM = null; return _op.apply(this, arguments); }; }
["n4psRec", "n4psSes"].forEach((a, i) => { const _a = ACT[a]; ACT[a] = function () { N6FROM = i ? "l" : "p"; try { return _a.apply(this, arguments); } finally { N6FROM = null; } }; });
const n6dye = (h, P) => { const t = P && N6T[P.tone]; return t ? h.replace(/--d1:[^;"]+;--d2:[^;"]+/, "--d1:" + t[0] + ";--d2:" + t[1]).replace(/--d3:[^;"]+/, "--d3:" + t[2]) : h; };
{ const _wl = vWLog; vWLog = function () { return n6dye(_wl.apply(this, arguments), PAGE); }; }
{ const _pv = vPreview; vPreview = function () { return n6dye(_pv.apply(this, arguments), PAGE); }; }
const n6red = () => { const k = (PAGE || {}).kind; return n6tone(PAGE) === "k" && /^n4(scale|wgrp|weighin)$/.test(k); };
const n6redden = h => n6red() ? h.replace(/class="([^"]*n4-k-weigh[^"]*)"/g, 'class="$1" style="--c:var(--c-scale)"') : h;
{ const _vp = vPage4; vPage4 = function (k) { const h = _vp.apply(this, arguments); return k === "n4weighin" ? n6redden(h) : k === "n4body" && (PAGE || {}).tone === "m" ? h.replace('class="n4 n4-spg"', 'class="n4 n4-spg" style="--c-nav:var(--c-body)"')
: /^n4(scale|wgrp)$/.test(k) && (PAGE || {}).tone === "b" ? h.replace(/class="([^"]*n4-k-scale[^"]*)"/g, 'class="$1" style="--c:var(--c-weigh)"') : h; }; }   // Scale weight opened inside Weigh-in stays peach
{ const _wc = n4wcalHTML; n4wcalHTML = function () { return n6redden(_wc.apply(this, arguments)); }; }
{ const _os = openSheet; openSheet = function (t, s, html, o) { return _os.call(this, t, s, typeof html === "string" && PAGE && (n6red() || PAGE.tone === "m") ? n6redden(html).replace('class="n4 n4-shc"', 'class="n4 n4-shc" style="--c-nav:var(--c-' + (n6red() ? "scale" : "body") + ')"') : html, o); }; }
ACT.n6recs = () => n4psOpen(["rec"]);   // PRs opens the list of records, so the card's record is its first row
ACT.n4body6 = () => openPage({ kind: "n4body", tone: "m" });
{ const _go = ACT.n4go; ACT.n4go = function (el) { if (!PAGE && el.dataset.k === "n4body") return ACT.n4body6(); return _go.apply(this, arguments); }; }
N4P.n4steps = { h: N4P.n4ex.h.replace("n4-k-ex", "n4-k-steps").replace("<h1>Exercises</h1>", "<h1>Steps</h1>"), c: N4P.n4ex.c, i: { unit: "steps", def: "W", rk: ["W", "M", "6M", "Y"], ranges: {} } };
N4P.n4sleep = { h: N4P.n4ex.h.replace("n4-k-ex", "n4-k-sleep").replace("<h1>Exercises</h1>", "<h1>Sleep</h1>"), c: N4P.n4ex.c, i: { unit: "", def: "W", rk: ["W", "M", "6M", "Y"], ranges: {} } };
function n6page(key, of, fmt, what, how) {
const P = N4P[key], R = {}, T = N4REAL, has = Object.keys(N4DAY).some(d => d <= T && of(d) > 0), mean = ds => { const v = ds.filter(d => d <= T).map(of).filter(x => x > 0); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
[0, 1].forEach(mon => {
const B = lvBuckets(mon), sfx = mon ? "_m" : "", n = d => LV_SAB[n4dt(d).getDay()] + " " + n4dt(d).getDate() + " " + LV_MAB[n4dt(d).getMonth()];
const mk = (bars, bw, vl, xl, tips, ds) => { const mx = key === "n4sleep" ? 10 : lvNice(Math.max(1000, ...bars) * 1.12), v = mean(ds);
return { kind: "bars", label: "Daily average", value: v ? fmt(v) : "--", unit: v ? undefined : "", fv: fmt, bars, max: mx, ticks: [0, mx / 2, mx], bw, vl, xl, tips, empty: has ? undefined : "" }; };
const mo = B.month;
R["W" + sfx] = mk(B.week.map(d => d > T ? 0 : of(d)), .7, [...Array(8)].map((_, i) => i / 7), B.week.map((d, i) => ({ x: i / 7, t: LV_SAB[n4dt(d).getDay()], on: d === T })), B.week.map(n), B.week);
R["M" + sfx] = mk(mo.map(of), .66, n4five(mo).vl, n4five(mo).xl, mo.map(n), mo);
const G = B.six; R["6M" + sfx] = Object.assign(mk(G.g.map(mean), .66, G.vl, G.xl, G.g.map(q => "Week of " + n4dt(q[0]).getDate() + " " + LV_MAB[n4dt(q[0]).getMonth()]), G.g.flat()), { xs: G.xs });
if (!mon) { const all = Object.keys(N4DAY), md = m => all.filter(d => d.slice(0, 7) === m); R.Y = mk(B.yr.map(m => mean(md(m))), .62, [...Array(13)].map((_, i) => i / 12), B.yr.map((m, i) => ({ x: i / 12, t: N4MON[i][0] })), B.yr.map((m, i) => N4MON[i].slice(0, 3) + " " + m.slice(0, 4)), B.yr.flatMap(md)); }
});
P.i.ranges = R; P.i.below = { all: has ? "" : '<div class="n6-hw"><b>' + what + "</b><p>" + how + "</p></div>" };
}
{ const _vp = vPage4; vPage4 = function (k) {
if (k === "n4steps") n6page(k, d => (N4DAY[d] || {}).st || 0, v => n4n(Math.round(v)), "No steps yet", "NitFit can't read your steps yet. When that link is built, every day fills in here by itself.");
if (k === "n4sleep") n6page(k, n4sleep, v => { const m = Math.round(v * 60); return Math.floor(m / 60) + "h " + m % 60 + "m"; }, "No sleep yet", "Link your Fitbit in Settings, under More apps to connect. After that every night fills in here by itself.");
return _vp.apply(this, arguments); }; }
if (typeof LV_TITLE !== "undefined") { const _hd = n4head; n4head = function () { return _hd.apply(this, arguments).replace(/(\d+)h (\d+)m/, "$1<small>h</small> $2<small>m</small>"); }; }
let N7LK = null;                                   // draws cards in these looks instead of his own (the + list)
const n7look = (id, c) => (N7LK || c.look || {})[id] || "";
const n7hm = m => (m >= 60 ? Math.floor(m / 60) + "<small>h</small> " : "") + Math.round(m % 60) + "<small>" + (m >= 60 ? "m" : "min") + "</small>";
const n7when = d => d === N4REAL ? "Today" : d === n4add(N4REAL, -1) ? "Yesterday" : d > n4add(N4REAL, -7) ? N4WD[n4dt(d).getDay()] : n4dtxt(d);
const n7rows = (L, k) => '<div class="n7-rw' + (k ? " " + k : "") + '">' + L.map(x => '<span><i>' + x[0] + "</i><b>" + x[1] + "</b></span>").join("") + "</div>";
const N7FL = '<svg class="n7-fl" viewBox="0 0 64 80"><defs><linearGradient id="n7f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 70%,#fff)"/><stop offset=".45" stop-color="var(--c)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 74%,#000)"/></linearGradient><linearGradient id="n7f2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3B8"/><stop offset="1" stop-color="#FFB05A"/></linearGradient></defs>'
+ '<path fill="url(#n7f1)" d="M34 1.5C36 15 51 23 56.5 41C62 61.5 50.5 78.5 32 78.5C13.5 78.5 2.5 64 6.5 45.5C8.8 35 15 30 18 20.5C21.5 26 22.5 31 24.5 34.5C31.5 27 35 14 34 1.5Z"/><path fill="url(#n7f2)" d="M33.5 41C35.5 49 45 53 45 63C45 71.5 39 76 32 76C24.5 76 18.5 70.5 19.5 62C20.3 55.5 25 52.5 27 47C29 49.5 29.3 51.5 30.6 53.6C33 50 34.2 45.5 33.5 41Z"/></svg>';
const N7PL = '<svg class="n7-pl" viewBox="0 0 120 120"><defs><linearGradient id="n7p1" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 70%,#fff)"/><stop offset=".5" stop-color="var(--c)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 52%,#000)"/></linearGradient><linearGradient id="n7p2" x1=".85" y1="1" x2=".15" y2="0"><stop offset="0" stop-color="color-mix(in oklab,var(--c) 66%,#1c1408)"/><stop offset="1" stop-color="color-mix(in oklab,var(--c) 40%,#1c1408)"/></linearGradient></defs>'
+ '<circle cx="60" cy="60" r="59" fill="url(#n7p1)"/><circle cx="60" cy="60" r="49.5" fill="url(#n7p2)"/>' + [0, 1, 2].map(i => '<path transform="rotate(' + (i * 120 - 90) + ' 60 60)" d="M82.5 47.5A8 8 0 0 1 95 43.6A39 39 0 0 1 95 76.4A8 8 0 0 1 82.5 72.5A26 26 0 0 0 82.5 47.5Z" fill="#1F1F21"/>').join("") + '<circle cx="60" cy="60" r="19.5" fill="url(#n7p1)"/><circle cx="60" cy="60" r="9.5" fill="#1F1F21"/></svg>';
function n7tape(v, unit) {
const per = unit === "cm" ? 11 : 28, sub = unit === "cm" ? 2 : 4, W = 170, a = Math.floor(v - W / 2 / per) - 1, b = Math.ceil(v + W / 2 / per) + 1; let s = "";
for (let i = a * sub; i <= b * sub; i++) { const q = i / sub, x = W / 2 + (q - v) * per, whole = i % sub === 0, half = i % sub === sub / 2, big = whole && (unit !== "cm" || q % 5 === 0); if (x < -6 || x > W + 6) continue;
s += '<path d="M' + x.toFixed(1) + " 0v" + (big ? 19 : whole || half ? 13 : 8.5) + '" stroke-width="' + (big ? 1.7 : 1.2) + '"/>' + (big ? '<text x="' + x.toFixed(1) + '" y="34">' + q + "</text>" : ""); }
return '<div class="n7-tp"><svg viewBox="0 0 170 44"><g stroke="currentColor">' + s + "</g></svg><i></i></div>";
}
const N7X = {   // example numbers
wt: [0, 66, 0, 58, 71, 0, 0], pr: [["Romanian deadlift", 42.5], ["Lat pulldown", 47.5], ["Chest press", 52.5]], st: [["Deep", 72, .18], ["REM", 98, .24], ["Light", 252, .58]], bed: [[23.4, 6.7], [23.9, 6.6], [22.9, 7.1], [24.3, 6.9], [23.2, 6.6], [23.6, 7.4], [23.1, 6.8]],
};
Object.assign(N6CARD, {
streak() {
const w = w5data(), n = !w.streak && N6SMP ? 8 : w.streak, W = w.weeks || []; let st = null, left = w.streak;
for (let i = W.length - 1; i >= 0 && left; i--) if (W[i].n >= brainStreakNeed()) { st = W[i]; left--; }
const since = st ? (n4dtxt(st.s).length > 6 ? "Since " : "Since<br>") + n4dtxt(st.s) : N6SMP ? "Since<br>1 Nov" : "Finish your week to light it";
return n6C("n4-k-work", n6go("n4workouts"), "Streak", "Full weeks", n6n(n), N7FL + '<span class="n6-ft n7-w">' + since + "</span>");
},
last() {
const s = lvSes([...Array(120)].map((_, i) => n4add(N4REAL, -i))).find(s => sessionSets(s.id).length), k = "n4-k-work";
if (!s && !N6SMP) return n6C(k, n6go("n4workouts"), "Last workout", "Newest", n6no("Your first workout shows up here"));
const nm = s ? lvSesName(s) : "Push A", m = s ? lvMins(s, sessionSets(s.id)) : 58, d = s ? n7when(s.d) : "Yesterday";
return '<a class="n4-card n4-mini n4-ins ' + k + '" ' + (s ? 'data-a="n7last" data-id="' + esc(s.id) + '"' : "") + '><b class="n4-ct">Last workout</b>' + N4CHV + '<span class="n4-cs n7-nm">' + esc(nm) + "</span>" + '<b class="n4-big n4-cc">' + n7hm(m || 0) + '</b><span class="n6-ft">' + d + "</span></a>";
},
time() {
const k = "n4-k-work", f = d => lvSes([d]).reduce((a, s) => a + lvMins(s, sessionSets(s.id)), 0), sum = n4thisWeek().reduce((a, d) => a + (d > N4TODAY ? 0 : f(d)), 0), smp = !sum && N6SMP;
return n6C(k, n6go("n4workouts"), "Workout time", "This week", n6n(sum || smp ? n7hm(smp ? 195 : sum) : "0<small>min</small>"), n6wk((d, i) => smp ? N7X.wt[i] : f(d)));
},
wdays() {
const m = n4wmap(), w0 = n4thisWeek()[0], D = [...Array(28)].map((_, i) => n4add(w0, i - 21)), past = D.filter(d => d <= N4TODAY), got = past.filter(d => m[d] != null).length, smp = !got && N6SMP, on = d => smp ? ![3, 11, 12].includes(D.indexOf(d)) : m[d] != null;
return n6C("n4-k-weigh", n6go("n4weighin"), "Weigh-in days", "Last 4 weeks", n6n(smp ? past.filter(on).length : got, "<q>of " + past.length + "</q>"), '<div class="n7-dy">' + D.map(d => '<i class="' + (d > N4TODAY ? "f" : on(d) ? "y" : d === N4TODAY ? "t" : "") + '"></i>').join("") + "</div>");
},
records(c) {
const R = n4recs().slice(0, 3), k = "n4-k-rec", list = n7look("records", c) === "list", a = 'data-a="n6recs"';
if (!R.length && !N6SMP) return n6C(k, n6go("n4workouts"), "PRs", "Newest", n6no("Your first record shows up here"));
if (list) return n6C(k, a, "PRs", "Newest", n7rows(R.length ? R.map(r => [esc(r.n), n4fmt(r.kg) + "<small>kg</small>"]) : N7X.pr.map(x => [x[0], n4fmt(x[1]) + "<small>kg</small>"]), "l3"));
const r = R[0]; let pv = 0; if (r) (N4XH[r.n] || []).forEach(([d, s]) => { if (d < r.d) s.split(",").forEach(x => { pv = Math.max(pv, +x.split("x")[0]); }); });
return n6C(k, a, "PRs", r ? n7when(r.d) : "Today", n6n(r ? n4fmt(r.kg) : "42.5", "kg"), N7PL + '<div class="n7-pt"><b>' + (r ? pv && r.kg > pv ? "+" + n4fmt(r.kg - pv) + " kg" : "First one" : "+2.5 kg") + "</b><span>" + esc(r ? r.n : "Romanian deadlift") + "</span></div>");
},
sizes(c) {
const M = c.meas.slice(0, 4), k = "n4-k-body", smp = { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 };
if (!M.length) return n6C(k, n6go("n4body"), "Body size", "Latest", n6no("Add a body part in Body details"));
return n6C(k, n6go("n4body"), "Body size", "Latest", n7rows(M.map(m => [esc(m.n), (m.v ? (+m.v).toFixed(1) : N6SMP ? (smp[m.id] || 31).toFixed(1) : "--") + '<small class="lo">' + c.body.unit + "</small>"]), M.length > 3 ? "l4" : ""));
},
stepgoal() {
const st = (N4DAY[N4TODAY] || {}).st || 0, has = Object.keys(N4DAY).some(d => N4DAY[d].st > 0), k = "n4-k-steps", a = n6go("n4steps"), G = 8000; if (!has && !N6SMP) return n6C(k, a, "Step goal", "Today", n6no("Shows up here once your steps are linked"));
const v = has ? st : 6240, f = Math.min(1, v / G), L = 2 * Math.PI * 42; return n6C(k, a, "Step goal", "Today", "", '<div class="n7-rg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="t"/>' + (f > .01 ? '<circle cx="50" cy="50" r="42" class="v" stroke-dasharray="' + (L * f).toFixed(1) + " " + L.toFixed(1) + '"/>' : "") + "</svg><p><b>" + n4n(v) + "</b><span>of " + n4n(G) + "</span></p></div>");
},
dist() {
const di = d => (N4DAY[d] || {}).di || 0, has = Object.keys(N4DAY).some(d => N4DAY[d].st > 0), k = "n4-k-steps", a = n6go("n4steps"); if (!has && !N6SMP) return n6C(k, a, "Distance", "This week", n6no("Shows up here once your steps are linked"));
const wk = n4thisWeek(), V = [...Array(7)].map((_, i) => has ? di(n4add(N4TODAY, i - 6)) : [5.4, 3.8, 5.9, 5, 4.5, 5.1, 4.6][i]); return n6C(k, a, "Distance", "This week", n6n(has ? wk.reduce((s, d) => s + (d > N4TODAY ? 0 : di(d)), 0).toFixed(1) : "34.3", "km"), n6line(V));
},
bedtime() {
const k = "n4-k-sleep", a = n6go("n4sleep"); if (!N6SMP) return n6C(k, a, "Bedtime", "Last night", n6no("Shows up here once your Fitbit is linked"));
const lo = 22, hi = 32.2; return n6C(k, a, "Bedtime", "Last night", '<b class="n4-big n4-cc">11:06<small>pm</small></b>', '<div class="n7-bd">' + N7X.bed.map((b, i, _, ti = n4thisWeek().indexOf(N4TODAY)) => i > ti ? "" : '<i style="top:' + ((b[0] - lo) / (hi - lo) * 100).toFixed(1) + "%;height:" + ((24 + b[1] - b[0]) / (hi - lo) * 100).toFixed(1) + '%"' + (i === ti ? ' class="on"' : "") + "></i>").map(x => "<span>" + x + "</span>").join("") + '</div><div class="n4-wk n7-wx"><div class="n4-wx">' + n4wl().split("").map((l, i) => { const ti = n4thisWeek().indexOf(N4TODAY); return '<span class="' + (i === ti ? "n4-on" : i > ti ? "n4-ft" : "") + '">' + l + "</span>"; }).join("") + "</div></div>");
},
stages() {
const k = "n4-k-sleep", a = n6go("n4sleep"); if (!N6SMP) return n6C(k, a, "Sleep stages", "Last night", n6no("Shows up here once your Fitbit is linked"));
return n6C(k, a, "Sleep stages", "Last night", "", '<div class="n7-sg">' + N7X.st.map((x, i) => "<span><i>" + x[0] + "</i><b>" + Math.floor(x[1] / 60) + "h " + x[1] % 60 + 'm</b><em style="width:' + (x[2] * 160).toFixed(0) + "%;opacity:" + [1, .68, .42][i] + '"></em></span>').join("") + "</div>");
},
});
{ const _cd = n4card; n4card = function (id, c) {
c = c || n4c(); let h = _cd.apply(this, arguments); if (!id.startsWith("b-") || !h) return h;
if (n7look(id, c) === "tape") { const m = c.meas.find(x => x.id === id.slice(2)), v = +m.v || (N6SMP ? { waist: 30.7, chest: 39.5, arms: 14.2, shoulders: 47, thighs: 22.4, calves: 14.6 }[m.id] || 31 : 0); if (v) h = h.replace(/<img[^>]*>/, "").replace(/<\/a>\s*$/, n7tape(v, c.body.unit) + "</a>"); }
if (N6SMP && !/<small/.test(h)) h = h.replace(/(<b class="n4-big n4-cc">[^<]+)(<\/b>)/, "$1<small>" + c.body.unit + "</small>$2");
return h.replace("<small>", '<small class="lo">'); }; }
ACT.n7last = el => openPage({ kind: "wlog", id: el.dataset.id, tone: "l" });
const N6BIG = { score: 180, scale: 370 };
function n6pack(ids, W) {
const hw = (W - 10) / 2, rows = [], out = {};
ids.forEach(id => { const h = N6BIG[id]; if (h) { rows.push({ a: 1, b: 1, h, ids: [[id, 0, W]] }); return; }
let r = rows.find(q => !q.a || !q.b); if (!r) rows.push(r = { a: 0, b: 0, h: 180, ids: [] });
if (!r.a) { r.a = 1; r.ids.push([id, 0, hw]); } else { r.b = 1; r.ids.push([id, hw + 10, hw]); } });
let y = 0; rows.forEach(r => { r.ids.forEach(([id, x, w]) => { out[id] = { x, y, w, h: r.h }; }); y += r.h + 10; }); out.H = Math.max(0, y - 10); return out;
}
const n6fix = id => N4FIX.includes(id);
const n6still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const n6plain = h => h.replace(/<label class="hp"[^>]*><input[^>]*><\/label>/g, "").replace(/ data-(a|k|x|c|i)="[^"]*"/g, "");   // a picture of a card: nothing in it can be tapped
function n6name(id, c) { c = c || n4c(); if (id.startsWith("m-")) return N4MUS[id.slice(2)]; if (id.startsWith("b-")) return (c.meas.find(m => "b-" + m.id === id) || {}).n || "Card";
return { score: "Training score", work: "Workouts", ex: "Exercises", sets: "Sets", weighin: "Weigh-in", scale: "Scale weight", steps: "Steps", sleep: "Sleep", records: "PRs", next: "Next up", streak: "Streak", strength: "Strength", goal: "Goal weight", last: "Last workout", time: "Workout time", wdays: "Weigh-in days", sizes: "Body size", stepgoal: "Step goal", dist: "Distance", bedtime: "Bedtime", stages: "Sleep stages" }[id] || "Card"; }
function n6cards(ids, smp) {
const out = {}, box = document.createElement("div"); lvSync(); N6IDS = ids; N6SMP = !!smp; try { box.innerHTML = n4layout(N4P.n4dash.h).replace("@WKCARD@", n4wkBody(true)); } finally { N6IDS = null; N6SMP = false; }
box.querySelectorAll("[data-cid]").forEach(e => { const id = e.dataset.cid; if (smp) n6sample(id, e); out[id] = n6plain(e.outerHTML); }); return out;
}
function n6sample(id, e) {
const big = e.querySelector(".n4-big"), m = n4wmap();
if (id === "sets" && big && big.textContent === "0") { e.querySelector(".n4-dcb").innerHTML = '<span class="n4-cs">This week</span>' + n6n(62) + n6wk((d, i) => [0, 18, 16, 0, 17, 11, 0][i]); e.dataset.smp = 1; }
if (id === "weighin" && !Object.keys(m).length) e.dataset.smp = 1;
if (id === "scale" && Object.keys(m).length < 2) { const P = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [4 + i * 34.4, [150, 138, 142, 120, 108, 112, 90, 74, 70, 48][i]]); e.querySelector(".n4-scg").insertAdjacentHTML("afterbegin", '<path d="' + n4smooth(P) + '" fill="none" stroke="var(--c)" stroke-width="2.3" stroke-linecap="round"/>'); e.dataset.smp = 1; }
}
const n6homeCard = id => { const e = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id); if (!e) return null; const k = e.cloneNode(true); k.style.visibility = ""; k.classList.remove("n4-press", "n6-new"); return n6plain(k.outerHTML); };
const n6i = d => '<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
const N6I = { plus: n6i("M22 13.6v16.8M13.6 22h16.8"), x: n6i("M14.2 14.2l15.6 15.6M29.8 14.2L14.2 29.8"), back: n6i("M25.2 13.6L16.8 22l8.4 8.4"), tick: n6i("M13.7 23.4L19.7 30.7L30.1 14.4"),
pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6.8 17.2L15.3 8.7"/><path d="M17.5 6.5l.02-.02" stroke-width="2.7"/></svg>',
min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M8.2 12h7.6"/></svg>',
add: '<svg viewBox="0 0 20 20"><path fill="currentColor" fill-rule="evenodd" d="M10 1a9 9 0 1 1 0 18a9 9 0 0 1 0-18zM10 5.3a.95.95 0 0 0-.95.95v2.8h-2.8a.95.95 0 0 0 0 1.9h2.8v2.8a.95.95 0 0 0 1.9 0v-2.8h2.8a.95.95 0 0 0 0-1.9h-2.8v-2.8a.95.95 0 0 0-.95-.95z"/></svg>' };
const N6K = [
["sets", "Sets", () => "See how many sets and exercises you did this week, day by day.", () => ["sets", "ex"]],
["work", "Workouts", () => "See this week's workouts and time, your last workout, or your streak.", () => ["work", "last", "time", "streak"]],
["wt", "Weight", () => "See today's weight, your last 30 days as one line, or how often you weighed in.", () => ["weighin", "scale", "wdays"]],
["mus", "Muscles", () => "Count your sets of the week for one muscle, and see it on your body.", () => Object.keys(N4MUS).map(k => "m-" + k)],
["str", "Strength", () => "See your newest personal record, or follow your best on one lift.", () => ["records", "records:list"].concat(n6lifts().slice(0, 8).map(x => "strength:" + x), n6lifts().length ? [] : ["strength"])],
["body", "Body Size", () => "Keep an eye on the parts of your body you measure with a tape.", c => c.meas.map(m => "b-" + m.id).concat(c.meas.length ? ["sizes"] : [], c.meas.map(m => "b-" + m.id + ":tape"))],
["steps", "Steps", () => "A quick glance at your steps. It fills in once NitFit can read them.", () => ["steps", "stepgoal", "dist"]],
["sleep", "Sleep", () => "See how long you slept last night. It fills in once your Fitbit is linked.", () => ["sleep", "bedtime", "stages"]],
];
const n6base = v => v.split(":")[0], n6lk = v => v.split(":")[1] || "", n6looks = b => b === "records" || b.startsWith("b-");
const n6now = () => E6 ? E6.ids : n4c().dash;
function n6isOn(v, c) { const b = n6base(v); if (!n6now().includes(b)) return false; return b === "strength" ? !v.includes(":") || n6lift(c) === v.slice(9) : !n6looks(b) || ((c.look || {})[b] || "") === n6lk(v); }
function n6vers(vs, smp) {
const c = n4c(), out = {}, box = [];
vs.forEach(v => { const b = n6base(v); if (b === "strength" || n6looks(b)) { N6SMP = !!smp; N7LK = { [b]: b === "strength" ? "" : n6lk(v) }; try { out[v] = n6plain(n4card(b, b === "strength" && v.includes(":") ? Object.assign({}, c, { lift: v.slice(9) }) : c).replace(/^(\s*<a\b)/, '$1 data-cid="' + b + '"')); } finally { N6SMP = false; N7LK = null; } } else box.push(b); });
return box.length ? Object.assign(n6cards(box, smp), out) : out;
}
const n6mus = (id, on) => { if (!id.startsWith("m-")) return {}; const k = id.slice(2), m = n4c().mus.filter(x => x !== k); return { mus: on ? m.concat(k) : m }; };   // Settings, Muscles, follows the cards
let E6 = null;                                     // open: { ids, el, drag, W }
function e6open() {
if (E6) return true; const main = $("#main"), dg = $("#main .n4-dg"); if (!dg || PAGE) return false; closeSheet();
const top = dg.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop, root = document.createElement("div"); root.id = "e6"; root.className = "n4";
root.innerHTML = '<div class="e6-s"><div style="height:' + top + 'px"></div><div class="n4-dg e6-g"></div></div><div class="e6-b"><button class="e6-gl" data-a="e6add" aria-label="Add a card">' + N6I.plus + '</button><button class="e6-gl e6-ok" data-a="e6done" aria-label="Done">' + N6I.tick + "</button></div>";
let dn = null, lt = null;
root.addEventListener("touchstart", e => { if (E6) E6.tt = Date.now(); const x = e.touches.length === 1 && e.target.closest(".e6-x"), p = e.touches[0]; dn = x ? { id: x.dataset.id, x: p.clientX, y: p.clientY } : null;
if (dn && lt && Date.now() - lt.t < 450 && Math.hypot(dn.x - lt.x, dn.y - lt.y) < 24) dn.id = null; }, { passive: true });
root.addEventListener("touchend", e => { if (E6) E6.tt = Date.now(); const d = dn, p = e.changedTouches[0]; dn = null; if (!d) return; if (!d.id || Math.hypot(p.clientX - d.x, p.clientY - d.y) > 14) return; lt = { x: d.x, y: d.y, t: Date.now() }; ACT.e6rm({ dataset: { id: d.id } }); }, { passive: false });
document.body.appendChild(root); E6 = { ids: n4c().dash.slice(), el: {}, drag: null, root, s: $(".e6-s", root), g: $(".e6-g", root), W: dg.clientWidth };
e6fill(); E6.s.scrollTop = main.scrollTop; void root.offsetHeight; root.classList.add("on"); document.body.classList.add("e6on"); setTimeout(() => { if (E6 && E6.root === root) document.body.classList.add("e6over"); }, 260);   // 15.54 speed: Home is not drawn under edit mode
setTimeout(function pic() { if (!E6 || A6) return; if (E6.drag) return void setTimeout(pic, 700); n6mount(); [...new Set(n6warm().innerHTML.match(/[rn]\d\/[\w-]+\.\w+/g))].forEach(u => { const i = new Image(); i.src = u; if (i.decode) i.decode().catch(() => {}); }); }, 650);   // the list and its pictures are ready before he presses +
return true;
}
function e6fill() {
const need = E6.ids.filter(id => !E6.el[id]), home = {}; need.forEach(id => { home[id] = n6homeCard(id); }); const miss = need.filter(id => !home[id]), got = miss.length ? n6cards(miss) : {};
Object.keys(E6.el).forEach(id => { if (!E6.ids.includes(id)) { const o = E6.el[id]; delete E6.el[id]; o.classList.add("bye"); setTimeout(() => o.classList.add("gone"), 120); setTimeout(() => o.remove(), 260); } });
need.forEach(id => { const o = document.createElement("div"), fx = n6fix(id); o.className = "e6-c " + (fx ? "fx" : "mv") + (N6BIG[id] ? " wd" : ""); o.dataset.id = id; if (!fx) o.dataset.a = "e6tap"; const d = Math.random();
o.innerHTML = '<div class="e6-in" style="animation-delay:-' + (d * .25).toFixed(3) + "s,-" + (d * .7 % .3).toFixed(3) + 's">' + (home[id] || got[id] || "") + (fx ? "" : '<button class="e6-x" data-a="e6rm" data-id="' + id + '" aria-label="Hide ' + esc(n6name(id)) + '"></button>') + "</div>";
E6.g.appendChild(o); E6.el[id] = o; });
e6place(need);
}
function e6place(now) {
const L = n6pack(E6.ids, E6.W); E6.L = L; E6.g.style.height = L.H + "px";
E6.ids.forEach(id => { const o = E6.el[id], p = L[id]; if (!o || !p) return; o.style.width = p.w + "px"; o.style.height = p.h + "px"; if (E6.drag && E6.drag.id === id) return;
if (now && now.includes(id)) { o.style.transition = "none"; o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)"; void o.offsetWidth; o.style.transition = ""; } else o.style.transform = "translate3d(" + p.x + "px," + p.y + "px,0)"; });
}
function e6save(more) { n4save(Object.assign({ dash: E6.ids.slice() }, more || {})); }
function e6grab(id, x, y) {
const o = E6 && E6.el[id]; if (!o || n6fix(id) || E6.drag) return; const p = E6.L[id], g = E6.g.getBoundingClientRect();
E6.drag = { id, dx: Math.max(0, Math.min(p.w, x - g.left - p.x)), dy: Math.max(0, Math.min(p.h, y - g.top - p.y)), x, y, from: E6.ids.join(), raf: 0, last: null }; o.classList.add("on"); E6.root.classList.add("drag"); haptic(); e6tick();
}
function e6tick() {
const D = E6 && E6.drag; if (!D) return; const s = E6.s, o = E6.el[D.id], sr = s.getBoundingClientRect(), t0 = sr.top + 128, b0 = sr.top + s.clientHeight - 104;   // near the top or the bottom the page rolls along
const v = D.y < t0 ? -Math.min(1, (t0 - D.y) / 90) : D.y > b0 ? Math.min(1, (D.y - b0) / 80) : 0; if (v) s.scrollTop += v * 13;
const g = E6.g.getBoundingClientRect(), px = D.x - g.left, py = D.y - g.top; o.style.transform = "translate3d(" + (px - D.dx) + "px," + (py - D.dy) + "px,0)";
const L = E6.L, own = L[D.id], over = p => px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h, hit = E6.ids.find(q => q !== D.id && !n6fix(q) && over(L[q])) || (py > L.H + 6 ? "end" : null);
if (over(own)) D.last = null;
else if (hit && hit !== D.last) { D.last = hit; const to = hit === "end" ? E6.ids.length - 1 : E6.ids.indexOf(hit), was = E6.ids.join(); E6.ids = E6.ids.filter(q => q !== D.id); E6.ids.splice(to, 0, D.id); if (E6.ids.join() !== was) { e6place(); if (navigator.vibrate) navigator.vibrate(4); } }
D.raf = requestAnimationFrame(e6tick);
}
function e6drop() {
const D = E6 && E6.drag; if (!D) return; cancelAnimationFrame(D.raf); E6.drag = null; const o = E6.el[D.id]; o.classList.remove("on"); o.classList.add("land"); setTimeout(() => o.classList.remove("land"), 400);
E6.root.classList.remove("drag"); e6place(); if (E6.ids.join() !== D.from) e6save(); haptic();
}
ACT.n4edit = () => { if (N4PS) n4psClose(); N4PSRET = null; if (PAGE || TAB !== "dashboard") { PAGE = null; STACK = []; TAB = "dashboard"; render(); setTimeout(e6open, 330); } else e6open(); haptic(); };
function n6quiet(f) {
const h = document.documentElement, was = h.classList.contains("n4calm"); h.classList.add("n4calm"); try { f(); } finally { if (!was) h.classList.remove("n4calm"); }
const m = $("#main"); if (m && m.getAnimations) m.getAnimations({ subtree: true }).forEach(a => { try { const t = a.effect.getComputedTiming(); if (t.iterations !== Infinity) a.finish(); } catch (e) { } });
}
ACT.e6done = () => { if (!E6) return; e6drop(); n6unmount(); const R = E6.root, y = E6.s.scrollTop; E6 = null; haptic(); n6quiet(render); $("#main").scrollTop = y; document.body.classList.remove("e6on", "e6over"); R.classList.remove("on"); R.classList.add("out"); setTimeout(() => R.remove(), 300); };
ACT.e6add = () => { if (!E6 || E6.drag) return; haptic(); n6sheet(); };
ACT.e6tap = el => { if (!E6 || E6.drag || A6 || Date.now() - (E6.rm || 0) < 750) return;   // while the cards are still closing up, a quick next tap is meant for a minus, not for the card under it
haptic(); n6sheet(el.dataset.id); };
ACT.e6rm = el => { if (!E6 || E6.drag || el.nodeType && Date.now() - (E6.tt || 0) < 900) return; const id = el.dataset.id;   // a finger is handled in e6open, this click is only for a mouse
if (!E6.ids.includes(id)) return; haptic(); E6.rm = Date.now(); E6.ids = E6.ids.filter(x => x !== id); e6save(n6mus(id, false)); e6fill(); };
{ const _t = ACT.tab; ACT.tab = function (el) { if (E6) { if (el.dataset.tab === TAB) { E6.s.scrollTo({ top: 0, behavior: n6still() ? "auto" : "smooth" }); return; } ACT.e6done(); } return _t.apply(this, arguments); }; }
function n6flip(f, fade) {   // fade = the card that was swapped in place: it only comes up softly
const R = {}, all = () => [...document.querySelectorAll("#main .n4-dg > [data-cid]")]; all().forEach(e => { R[e.dataset.cid] = e.getBoundingClientRect(); });
f(); render(); if (n6still()) return; all().forEach(e => { const a = R[e.dataset.cid], b = e.getBoundingClientRect(); if (!e.animate) return;
if (!a || e.dataset.cid === fade) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
else if (Math.abs(a.left - b.left) + Math.abs(a.top - b.top) > 1) e.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)" }); });
}
let H6 = null;                                     // { id, card, root, live, x, y }: live = the finger that opened it is still down
function e6hold(card, x, y) {
const id = card.dataset.cid, fx = n6fix(id), r = card.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight, vh = innerHeight, W = Math.min(innerWidth, 600), L0 = (innerWidth - W) / 2, sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sat")) || 47;
const mw = 248, mh = 104, cx = r.left + r.width / 2, cy = r.top + r.height / 2, g = Math.min(1.145, (W - 33) / w, (vh - sat - mh - 60) / h), gw = w * g, gh = h * g, M = 16.5;
haptic(); if (navigator.vibrate) navigator.vibrate(12);
const tx = Math.max(L0 + M, Math.min(L0 + W - M - gw, cx - gw / 2)) + gw / 2 - cx, ty = Math.max(sat + 8, Math.min(vh - 30 - mh - 16 - gh, cy - gh / 2)) + gh / 2 - cy;
const left = cx + tx - gw / 2, bot = cy + ty + gh / 2, right = cx > innerWidth / 2 + 20 && w < W * .7, root = document.createElement("div"), mi = (a, ic, t, red) => '<button data-a="' + a + '"' + (red ? ' class="red"' : "") + ">" + ic + "<span>" + t + "</span></button>"; root.id = "e6h";
const k = card.cloneNode(true); k.classList.remove("n4-press", "n6-new"); k.style.cssText = "";
root.innerHTML = '<div class="e6-dm" data-a="e6hx"></div><div class="n4 n4-shc e6-hc" style="left:' + (cx - w / 2) + "px;top:" + (cy - h / 2) + "px;width:" + w + "px;height:" + h + "px;--dx:" + tx + "px;--dy:" + ty + "px;--g:" + g.toFixed(4) + '"><div class="n4-dg e6-one">' + n6plain(k.outerHTML) + "</div></div>"
+ '<div class="e6-mn" style="left:' + (w > W * .7 ? left + 55 : right ? left + gw - mw : left) + "px;top:" + (bot + 16) + "px;width:" + mw + "px;transform-origin:" + (right ? "70%" : "30%") + ' -8px">' + '<i class="e6-hl"></i>' + (fx ? (n7now() ? mi("n7resume", N7I.play, "Resume Score") : mi("e6hp", N7I.pause, "Pause Score")) + mi("e6hg", N7I.goal, "Change Goal") : mi("e6hc", N6I.pen, "Edit") + mi("e6hr", N6I.min, "Hide", 1)) + "</div>";
document.body.appendChild(root); card.style.visibility = "hidden"; H6 = { id, card, root, live: true, x, y }; n7slide($(".e6-mn", root)); void root.offsetHeight; root.classList.add("on"); if (!fx) setTimeout(() => { if (H6 && H6.root === root) n6mount(); }, 460);
}
function e6hEnd(then, fast) { const h = H6; if (!h) { if (then) then(); return; } H6 = null; if (!A6) setTimeout(() => { if (!A6 && !E6 && !H6) n6unmount(); }, 300); h.root.classList.remove("on"); const end = () => { h.card.style.visibility = ""; h.root.remove(); }; if (fast) { end(); if (then) then(); } else setTimeout(() => { end(); if (then) then(); }, 200); }
ACT.e6hx = () => e6hEnd();
ACT.e6hc = () => { const id = H6 && H6.id; if (!id) return; haptic(); n6sheet(id); e6hEnd(); };   // the list starts at once, while the menu is still going away
function n7slide(mn) {
const hl = $(".e6-hl", mn), B = $$("button", mn); let from = null, at = -1;
mn._at = y => { const r = mn.getBoundingClientRect(), i = y < r.top + 4 || y > r.bottom - 4 ? -1 : y < r.top + r.height / 2 ? 0 : 1; if (i === at) return; const was = at; at = i; if (i < 0) { hl.classList.remove("on"); return; } if (was < 0) { hl.style.transition = "opacity .12s"; } hl.style.transform = "translateY(" + i * 42 + "px)"; void hl.offsetWidth; hl.style.transition = ""; hl.classList.add("on"); if (navigator.vibrate) navigator.vibrate(3); };
mn._go = () => { const b = B[at]; at = -1; hl.classList.remove("on"); if (b) b.click(); };
mn.addEventListener("touchstart", e => { from = e.touches[0].clientY; mn._at(from); }, { passive: true });
mn.addEventListener("touchmove", e => { const y = e.touches[0].clientY; if (from != null && Math.abs(y - from) > 6) mn._sl = 1; mn._at(y); if (e.cancelable) e.preventDefault(); }, { passive: false });
mn.addEventListener("touchend", e => { if (mn._sl) { mn._sl = 0; if (e.cancelable) e.preventDefault(); mn._go(); } else { at = -1; } });   // a plain tap stays a real tap
}
ACT.e6hr = () => { const id = H6 && H6.id; if (!id) return; haptic(); e6hEnd(() => n6flip(() => n4save(Object.assign({ dash: n4c().dash.filter(x => x !== id) }, n6mus(id, false)))), true); };
(function e6touch() {
let t = null, x0 = 0, y0 = 0, el = null, eat = 0, last = 0;
const off = () => { clearTimeout(t); t = null; if (el) el.classList.remove("n4-press"); el = null; };
const down = (T, x, y) => {
off(); if (!T.closest) return; x0 = x; y0 = y;
if (E6) { const c = T.closest("#e6 .e6-c.mv"); if (!c || A6 || T.closest(".e6-x") || E6.drag) return; t = setTimeout(() => { t = null; e6grab(c.dataset.id, x, y); }, 260); return; }
const c = T.closest("#main .n4-dg > [data-cid]"); if (!c || H6 || A6 || PAGE || SHEET || N4PS || $("#n4cal")) return;
el = c; c.classList.add("n4-press"); t = setTimeout(() => { t = null; const k = el; off(); if (k && k.isConnected) e6hold(k, x, y); }, 450);
};
const move = (x, y, e) => {
if (E6 && E6.drag) { E6.drag.x = x; E6.drag.y = y; if (e && e.cancelable) e.preventDefault(); return; }
if (H6 && H6.live) { if (e && e.cancelable) e.preventDefault(); const h = H6, mn = $(".e6-mn", h.root); if (n6fix(h.id) && (h.sl || y - h.y > 14)) { h.sl = 1; mn._at(y); return; } if (Math.hypot(x - h.x, y - h.y) > 14) { h.live = false; eat = Date.now(); e6hEnd(null, true); if (e6open() && !n6fix(h.id)) e6grab(h.id, x, y); } return; }   // hold and pull: straight into edit mode
if ((t || el) && Math.hypot(x - x0, y - y0) > 9) off();
};
const up = () => { off(); if (E6 && E6.drag) { eat = Date.now(); e6drop(); } if (H6 && H6.live) { H6.live = false; eat = Date.now(); if (H6.sl) $(".e6-mn", H6.root)._go(); } };
document.addEventListener("touchstart", e => { last = Date.now(); if (e.touches.length > 1) { up(); return; } down(e.target, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
document.addEventListener("touchmove", e => { last = Date.now(); move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive: false });
["touchend", "touchcancel"].forEach(k => document.addEventListener(k, () => { last = Date.now(); up(); }));
document.addEventListener("mousedown", e => { if (e.button === 0 && Date.now() - last > 900) down(e.target, e.clientX, e.clientY); });
document.addEventListener("mousemove", e => { if (Date.now() - last > 900) move(e.clientX, e.clientY, e); });
document.addEventListener("mouseup", () => { if (Date.now() - last > 900) up(); });
document.addEventListener("click", e => { if (Date.now() - eat < 450 && e.target.closest && e.target.closest("#main,#e6 .e6-g,#e6h .e6-dm")) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener("contextmenu", e => { if (e.target.closest && e.target.closest("#main .n4-dg > [data-cid],#e6,#e6h,#e6a")) e.preventDefault(); });
const away = () => { off(); if (E6 && E6.drag) e6drop(); if (H6) e6hEnd(null, true); }; document.addEventListener("visibilitychange", () => { if (document.hidden) away(); }); addEventListener("pagehide", away);
addEventListener("resize", () => { if (!E6) return; const w = $("#main .n4-dg"); if (w && w.clientWidth) { E6.W = w.clientWidth; e6place(E6.ids); } });
})();
{ const _nd = lvNewDay; lvNewDay = function () { if (E6 || H6 || A6) return; return _nd.apply(this, arguments); }; }
let A6 = null;                                     // A6: { root, rep, kind, vs, i }
const n6one = (h, wd, st) => '<div class="n4-dg e6-one' + (wd ? " wd" : "") + '"' + (st ? ' style="' + st + '"' : "") + ">" + h + "</div>";
let N7PC = null;
function n7pics(K) {
const c = n4c(); let n = 0; for (const e of EV) if (e.type !== "settings.upserted") n++; const key = n + "|" + N4REAL + "|" + JSON.stringify([c.meas, c.body, c.wkStart, S.settings.demo]);
if (!N7PC || N7PC.key !== key) N7PC = { key, k: {} }; return N7PC.k[K[0]] || (N7PC.k[K[0]] = n6vers(K[3](c), true));
}
function n7warm() {
clearTimeout(n7warm.t); n7warm.t = setTimeout(function go() { if (document.hidden || PAGE || TAB !== "dashboard" || H6 || A6 || E6 && E6.drag || Date.now() - (n7warm.at || 0) < 700) { n7warm.t = setTimeout(go, 900); return; }
const K = N6K.find(k => k[3](n4c()).length && !(N7PC && N7PC.k[k[0]])); if (!K) { n6warm(); return; } n7pics(K); n7warm.t = setTimeout(go, 160); }, 1200);
}
document.addEventListener("touchstart", () => { n7warm.at = Date.now(); }, { passive: true, capture: true });
{ const _r = render; render = function () { const r = _r.apply(this, arguments); if (TAB === "dashboard") n7warm(); return r; }; }
function n7pose(d, n, big) {
const a = Math.abs(d), sg = d < 0 ? -1 : 1, X = big ? 107 : 62, k = n > 3 ? Math.max(0, Math.min(1, (a - 1) / (n / 2 - 1))) : Math.max(0, (a - 1) / .5);
let x, s, r; if (n === 2) { const f = a * Math.PI; x = (big ? 42 : 35) * (1 - Math.cos(f)) + sg * (big ? 74 : 50) * Math.sin(f) - (big ? 0 : 30); s = .85 + .15 * Math.cos(f); r = Math.sin(f); }
else if (a <= 1) { x = sg * X * (1.7 * a - .7 * a * a); s = 1 - .29 * Math.pow(a, 1.3); r = Math.sin(a * 1.9); }   // next to each other when they change places, never through each other
else { x = sg * X * Math.cos(Math.min(1, k) * Math.PI / 2); s = .71 - .1 * Math.min(1, k); r = .946 * (1 - Math.min(1, k)); }
const dim = a <= 1 ? .58 * a : .58 + .2 * Math.min(1, a - 1), op = n > 3 ? Math.max(0, Math.min(1, 2.3 - a)) : 1;
return { t: "translate3d(" + x.toFixed(1) + "px,0,0) rotateY(" + (sg * 20 * r).toFixed(1) + "deg) scale(" + s.toFixed(4) + ")", z: 200 - Math.round(a * 20), dim: dim.toFixed(3), op: op.toFixed(2) };
}
const n7dist = (i, pos, n) => { let d = (i - pos) % n; if (d > n / 2) d -= n; if (d <= -n / 2) d += n; return d; };
const n7circ = (vs, P, big, at) => '<div class="e7-c' + (big ? " lg" : "") + '" data-at="' + at + '">' + vs.map((v, i) => { const q = n7pose(n7dist(i, at, vs.length), vs.length, big); return '<div class="e7-i" style="transform:' + q.t + ";z-index:" + q.z + ";opacity:" + q.op + (q.op <= 0 ? ";visibility:hidden" : "") + '">' + n6one(P[v] || "", N6BIG[n6base(v)]) + '<u style="opacity:' + q.dim + '"></u></div>'; }).join("") + "</div>";
function n7lay(C) { const n = C.it.length; C.it.forEach((e, i) => { const q = n7pose(n7dist(i, C.pos, n), n, C.big), st = e.style; if (q.op <= 0) { if (st.visibility !== "hidden") st.visibility = "hidden"; return; } st.visibility = ""; st.transform = q.t; st.zIndex = q.z; st.opacity = q.op; e.lastChild.style.opacity = q.dim; });
const f = ((Math.round(C.pos) % n) + n) % n; if (f !== C.at) { C.at = f; C.el.dataset.at = f; if (C.on) C.on(f); if (navigator.vibrate) navigator.vibrate(3); } }
function n7spin(el, on) {
if (el._c) return el._c; const C = el._c = { el, it: [...el.children], big: el.classList.contains("lg"), pos: +el.dataset.at, at: +el.dataset.at, on, raf: 0 }, W = C.big ? 140 : 86; if (C.it.length < 2) return C;
const host = el.closest(".e6-st") || el;   // in the list the whole row takes the finger, also through the label of home/haptic.js
let id = null, x0 = 0, y0 = 0, p0 = 0, lx = 0, lt = 0, v = 0, go = false;
C.to = (T, v0) => { cancelAnimationFrame(C.raf); if (n6still()) { C.pos = T; n7lay(C); return; } const A = C.pos - T, w = 18, B = (v0 || 0) + w * A, s = performance.now();   // Apple's spring: quick, no bounce
const f = now => { const t = Math.max(0, now - s) / 1000, y = (A + B * t) * Math.exp(-w * t); if (t > .2 && Math.abs(y) < .003) { C.pos = T; n7lay(C); return; } C.pos = T + y; n7lay(C); C.raf = requestAnimationFrame(f); }; C.raf = requestAnimationFrame(f); };
host.addEventListener("pointerdown", e => { if (!e.isPrimary || e.button > 0 || C.big && e.clientX < 28) return; id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; lt = e.timeStamp; v = 0; go = false; if (C.raf) { cancelAnimationFrame(C.raf); C.raf = 0; if (Math.abs(C.pos - Math.round(C.pos)) > .06) go = true; } p0 = C.pos; });
host.addEventListener("pointermove", e => { if (e.pointerId !== id) return; const dx = e.clientX - x0; if (!go) { if (Math.abs(dx) < 6 || Math.abs(e.clientY - y0) > Math.abs(dx)) return; go = true; x0 = e.clientX; } try { if (!host.hasPointerCapture(id)) host.setPointerCapture(id); } catch (_) {}
const dt = Math.max(1, e.timeStamp - lt); v = .6 * v + .4 * (-(e.clientX - lx) / W / dt * 1000); lx = e.clientX; lt = e.timeStamp; C.pos = p0 - (e.clientX - x0) / W; cancelAnimationFrame(C.raf); C.raf = requestAnimationFrame(() => { C.raf = 0; n7lay(C); }); });
const up = e => { if (e.pointerId !== id) return; id = null; if (!go) { if (C.pos !== Math.round(C.pos)) C.to(Math.round(C.pos)); return; } if (e.timeStamp - lt > 90) v = 0; el._eat = Date.now(); let T = Math.round(C.pos + Math.max(-.45, Math.min(.45, v * .05))); if (T === Math.round(p0) && Math.abs(v) > 1.2) T += Math.sign(v); else if (Math.abs(v) > 9) T += Math.sign(v) * Math.min(4, Math.floor(Math.abs(v) / 9)); C.to(T, v); };   // a swipe is one card, only a really fast one goes further
host.addEventListener("pointerup", up); host.addEventListener("pointercancel", up);
host.addEventListener("click", e => { if (Date.now() - (el._eat || 0) < 350) { e.stopPropagation(); e.preventDefault(); return; } if (C.big) { const k = C.it.indexOf(e.target.closest(".e7-i")); if (k >= 0 && k !== C.at) C.to(Math.round(C.pos) + Math.round(n7dist(k, Math.round(C.pos), C.it.length))); } }, true);
return C;
}
document.addEventListener("pointerdown", e => { const st = e.target.closest && e.target.closest(".e6-st"), c = st && st.querySelector(".e7-c"); if (c && !c._c) n7spin(c); }, true);   // the first touch makes a circle ready, then the row gets this same touch
function n6warm() {
if (N7PC && N7PC.v) return N7PC.v; const c = n4c(), v = document.createElement("div"); v.className = "e6-v"; n7pics(N6K[0]); v.innerHTML = '<h1>Add a Card to<br>Your Dashboard</h1>' + N6K.map(k => [k, k[3](c)]).filter(x => x[1].length).map(([k, vs]) => '<div class="e6-st" role="button" data-a="e6af" data-k="' + k[0] + '">' + n7circ(vs, n7pics(k), false, 0) + "<p>" + k[2]() + "</p></div>").join("<hr>"); return N7PC.v = v;
}
let N7PRE = null;
function n6mount() {
if (N7PRE && N7PRE.v === (N7PC && N7PC.v) && N7PRE.root.isConnected) return N7PRE.root; n6unmount(); const root = document.createElement("div"); root.id = "e6a";
root.innerHTML = '<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p lst">' + '<div class="e6-nv"><b>Add a Card to Your Dashboard</b></div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' + N6I.x + "</button></div>";
const p = $(".e6-p", root), v = n6warm(); p.insertBefore(v, p.firstChild); v.style.transform = v.style.transition = ""; v.onscroll = () => p.classList.toggle("sc", v.scrollTop > 60); document.body.appendChild(root); v.scrollTop = 0;
a6touch(p); $$(".e6-st", v).forEach((e, i) => e.classList.toggle("e6-lat", i > 2)); N7PRE = { root, v }; return root;
}
function n6unmount() { if (N7PRE) { N7PRE.root.remove(); N7PRE = null; } }
function n6sheet(id) {
if (A6) return; const root = n6mount(); N7PRE = null; A6 = { root, rep: id || null }; void root.offsetHeight; requestAnimationFrame(() => requestAnimationFrame(() => { if (A6 && A6.root === root) { root.classList.add("on"); document.body.classList.add("e6dim"); setTimeout(() => { $$(".e6-lat", root).forEach(e => e.classList.remove("e6-lat")); if (A6 && A6.root === root) a6cover(true); }, 440);   // the kinds below the screen are drawn when the sheet stands, all in one go
} }));   // drawn first, then it moves: no dropped frame at the start
}
function a6cover(on) {
if (!on) { $$(".e6-hid").forEach(e => e.classList.remove("e6-hid")); return; }
const top = $(".e6-p", A6.root).getBoundingClientRect().top + 44; $$(E6 ? "#e6 .e6-c,#tabs" : "#main .n4-dg > [data-cid],#main .n7-ed,#tabs").filter(e => e.getBoundingClientRect().top > top).forEach(e => e.classList.add("e6-hid"));
}
function a6close(then) { const a = A6; if (!a) return; a6cover(false); A6 = null; a.root.classList.remove("on"); document.body.classList.remove("e6dim"); const p = $(".e6-p", a.root); p.style.transition = ""; p.style.transform = ""; setTimeout(() => a.root.remove(), 520); if (then) setTimeout(then, 90); }
function a6kind(K, front) {
const c = n4c(), vs = K[3](c), at = front || 0, d = document.createElement("div"); d.className = "e6-d";
d.innerHTML = '<div class="e6-dt"><b>' + K[1] + "</b><p>" + K[2]() + '</p></div><div class="e6-sw">' + n7circ(vs, n7pics(K), true, at) + '</div><div class="e6-pa">Previously Added</div><div class="e6-ds">' + (vs.length > 1 ? vs.map(() => "<i></i>").join("") : "") + '</div><button class="e6-go" data-a="e6put"></button>';
Object.assign(A6, { kind: K, vs, i: at, d }); A6.root.querySelector(".e6-p").insertBefore(d, A6.root.querySelector(".e6-cl")); a6sync(); n7spin($(".e7-c", d), i => { if (A6 && A6.d === d) { A6.i = i; a6sync(); } });
}
function a6what() { const c = n4c(), v = A6.vs[A6.i]; return n6isOn(v, c) ? "on" : A6.rep || n6now().includes(n6base(v)) ? "swap" : "add"; }   // Strength is one card: another lift swaps the lift on it
function a6sync() {
const w = a6what(), b = $(".e6-go", A6.d); A6.d.classList.toggle("was", w === "on"); $$(".e6-ds i", A6.d).forEach((x, i) => x.classList.toggle("on", i === A6.i));
b.disabled = w === "on"; b.innerHTML = w === "swap" ? "Swap Current Card" : N6I.add + "Add Card";
}
ACT.e6ax = () => { if (!A6) return; haptic(); a6close(); };
ACT.e6af = el => { if (!A6 || A6.d) return; haptic(); const K = N6K.find(k => k[0] === el.dataset.k), p = $(".e6-p", A6.root); a6kind(K, el.nodeType && +($(".e7-c", el) || { dataset: {} }).dataset.at || 0); a6btn("back"); void p.offsetHeight; p.classList.add("in"); };
ACT.e6ab = () => { if (!A6 || !A6.d || A6.ps) return; haptic(); a6back(); };
function a6back() { const p = $(".e6-p", A6.root), d = A6.d; A6.d = null; p.classList.remove("in"); [p, d, $(".e6-v", p), $(".e6-nv", p)].forEach(x => { x.style.transition = ""; x.style.transform = ""; }); a6btn("x"); setTimeout(() => d.remove(), 520); }
function a6btn(k) { const b = $(".e6-cl", A6.root); b.dataset.a = k === "x" ? "e6ax" : "e6ab"; b.setAttribute("aria-label", k === "x" ? "Close" : "Back"); b.innerHTML = N6I[k]; const s = b.firstChild; if (s.animate && !n6still()) s.animate([{ opacity: 0, filter: "blur(5px)", transform: "scale(.7)" }, { opacity: 1, filter: "blur(0)", transform: "none" }], { duration: 260, easing: "ease-out" }); }
function a6touch(p) {
let tg = null, m = null, x0 = 0, y0 = 0, d = 0, lt = 0, ld = 0, sp = 0; const wide = () => p.clientWidth;
p.addEventListener("touchstart", e => { m = e.touches.length === 1 && A6 ? "?" : null; tg = e.target; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; d = sp = ld = 0; lt = e.timeStamp; }, { passive: true });
p.addEventListener("touchmove", e => {
if (!m || m === "no" || !A6) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
if (m === "?") { if (Math.hypot(dx, dy) < 2) return; const v = $(".e6-v", p); m = A6.d && !A6.ps && x0 < 28 && dx > Math.abs(dy) ? "back" : tg && tg.closest && tg.closest(".n7-wl") ? "no" : dy > Math.abs(dx) && (A6.d || !v || v.scrollTop <= 0) ? "pull" : "no"; if (m === "no") return; if (m === "back") [A6.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => { q.style.transition = "none"; }); else { a6cover(false); p.style.transition = "none"; } }
if (e.cancelable) e.preventDefault(); d = Math.max(0, m === "back" ? dx : dy); sp = (d - ld) / Math.max(1, e.timeStamp - lt); ld = d; lt = e.timeStamp;
if (m === "pull") p.style.transform = "translateY(" + d + "px)"; else { A6.d.style.transform = "translateX(" + d + "px)"; const q = "translateX(" + (-.3 * (wide() - d)) + "px)"; $(".e6-v", p).style.transform = q; }
}, { passive: false });
const up = () => { const k = m; m = null; if (!A6 || k !== "back" && k !== "pull") return; if (k === "pull") { if (d > p.clientHeight * .3 || sp > .5 && d > 24) a6close(); else { p.style.transition = ""; p.style.transform = ""; const a = A6; setTimeout(() => { if (A6 === a && !m) a6cover(true); }, 560); } }
else if (d > wide() * .4 || sp > .5) a6back(); else [A6.d, $(".e6-v", p), $(".e6-nv", p)].forEach(q => { q.style.transition = ""; q.style.transform = ""; }); };
p.addEventListener("touchend", up); p.addEventListener("touchcancel", up);
}
ACT.e6put = el => {
if (!A6 || !A6.d || el.disabled) return; const w = a6what(); if (w === "on") return; const v = A6.vs[A6.i], id = n6base(v), rep = A6.rep, c = n4c(), more = n6mus(id, true); let dash = n6now().slice(); haptic();
if (id === "strength" && v.includes(":")) more.lift = v.slice(9); if (n6looks(id)) more.look = Object.assign({}, c.look, { [id]: n6lk(v) });
if (rep && rep !== id && dash.includes(rep)) { dash = dash.filter(x => x !== id).map(x => x === rep ? id : x); if (rep.startsWith("m-")) more.mus = (more.mus || c.mus).filter(x => x !== rep.slice(2)); }   // it stands where the held card stood, never twice
else if (!dash.includes(id)) dash.push(id);
const old = w === "swap" ? rep || id : null;
a6close(() => { if (E6) { const o = old && E6.el[old]; if (o) { delete E6.el[old]; o.classList.add("bye"); setTimeout(() => o.classList.add("gone"), 120); setTimeout(() => o.remove(), 260); } E6.ids = dash; n4save(Object.assign({ dash }, more)); if (id === "strength" || n6looks(id)) { const h = [...document.querySelectorAll("#main .n4-dg > [data-cid]")].find(x => x.dataset.cid === id); if (h) h.remove(); } e6fill(); const n = E6.el[id]; if (n && n.animate && !n6still()) n.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" }); }
else n6flip(() => n4save(Object.assign({ dash }, more)), id); });
};
const n7ps = () => { const p = (S.settings.n4 || {}).pause; return Array.isArray(p) ? p.filter(x => x && typeof x.a === "string" && typeof x.b === "string" && x.a <= x.b) : []; };
const n7now = () => n7ps().find(x => x.a <= N4REAL && x.b >= N4REAL) || null;                       // the pause that runs today
const n7off = d => n7ps().some(x => x.a <= d && x.b >= d) && !((N4DAY[d] || {}).s > 0);              // a day that counts for nothing
const n7wkoff = s => n7ps().some(x => x.a <= n4add(s, 6) && x.b >= s);                              // a week with a paused day in it
const n7back = p => n4add(p.b, 1);                                                                  // the day it goes on again
const n7day = d => { const x = n4dt(d); return x.getDate() + " " + N4MON[x.getMonth()]; };
const n7gray = (size, w) => '<svg class="dsv n4-k-score n7-gr" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + (size - w) / 2 + '" fill="none" stroke="var(--c)" stroke-width="' + w + '"/></svg>';
function n7set(list) { n4save({ pause: list.slice(-24) }); W5D = null; }
{ const _sc = n4scoreCard; n4scoreCard = function (h) { const p = n7now(); if (!p) return _sc.apply(this, arguments); const one = p.b === N4REAL;
return h.replace(/<svg class="dsv[\s\S]*?<\/svg>/, n7gray(108, 21)).replace(/<div class="n4-rm">[\s\S]*?<\/div>/, '<div class="n4-rm n7-pz"><span>' + (one ? "Paused" : "Paused until") + "</span><b>" + (one ? "Today" : n4dtxt(n7back(p))) + "</b></div>"); }; }
const N7I = {
pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="8.2"/><path d="M10 8.9v6.2M14 8.9v6.2" stroke-width="1.7"/></svg>',
play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><path d="M10.4 8.9l4.8 3.1-4.8 3.1z" fill="currentColor" stroke-width="1"/></svg>',
goal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8" stroke-width="2.2" stroke-dasharray="9.2 3.37" transform="rotate(-68 12 12)"/><path d="M8.3 12h2.6M13.2 12h2.6M14.5 10.7v2.6" stroke-width="1.3"/></svg>',
};
function n7sheet(html, cls) {
if (A6) return null; const root = document.createElement("div"); root.id = "e6a"; root.className = "e7-ps"; A6 = { root, rep: "score", ps: 1 };
root.innerHTML = '<div class="e6-dm" data-a="e6ax"></div><div class="n4 e6-p ' + (cls || "") + '"><div class="e6-d">' + html + '</div><button class="e6-gl e6-cl" data-a="e6ax" aria-label="Close">' + N6I.x + "</button></div>";
document.body.appendChild(root); A6.d = $(".e6-d", root); a6touch($(".e6-p", root)); void root.offsetHeight;
requestAnimationFrame(() => requestAnimationFrame(() => { if (A6 && A6.root === root) { root.classList.add("on"); document.body.classList.add("e6dim"); } })); return root;
}
const n7dt = (t, p) => '<div class="e6-dt"><b>' + t + "</b><p>" + p + "</p></div>";
function n7pauseSheet() {
const T = N4REAL; let wk = n4add(n4mon0(T), 7); if (wk === n4add(T, 1)) wk = n4add(wk, 7);
let mo = n4dt(T); mo = n4iso(new Date(mo.getFullYear(), mo.getMonth() + 1, 1)); if (mo === n4add(T, 1)) { const x = n4dt(mo); mo = n4iso(new Date(x.getFullYear(), x.getMonth() + 1, 1)); }
const b = (t, d) => '<button class="n7-b" data-a="n7pz" data-d="' + d + '">' + t + "</button>", next = n4dt(wk) - n4dt(T) > 7.5 * 864e5 ? "next " : "";
n7sheet(n7dt("Pause Training Score", "Rest without losing anything. Your streak stays, and paused days don't count.") + '<div class="n7-big">' + n4dial(209, 42, 1, "n4-k-score", true, true) + '</div><div class="n7-bs">'
+ b("For Today", T) + b("Until " + next + N4WD[n4dt(wk).getDay()], n4add(wk, -1)) + b("Until " + N4MON[n4dt(mo).getMonth()], n4add(mo, -1)) + '<button class="n7-b" data-a="n7cust">Custom</button></div>');
setTimeout(() => { const g = A6 && A6.ps && $(".n7-big", A6.root); if (g) g.classList.add("off"); }, 260);   // the ring goes gray while the sheet comes up
}
function n7pauseTo(last) {
const L = n7ps().filter(x => x.b < N4REAL || x.a > N4REAL); a6close(() => { n7set(L.concat({ a: N4REAL, b: last })); n7draw(); });
}
function n7draw() { n6quiet(render); const e = $('#main .n4-dg > [data-cid="score"] .n4-rw'); if (e && e.animate && !n6still()) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: "ease-out" }); }
ACT.n7pz = el => { haptic(); n7pauseTo(el.dataset.d); };
ACT.n7resume = () => { const y = n4add(N4REAL, -1); haptic(); e6hEnd(() => { n7set(n7ps().map(x => x.a <= N4REAL && x.b >= N4REAL ? { a: x.a, b: y } : x).filter(x => x.a <= x.b)); n7draw(); }); };
let N7W = 1;
ACT.n7cust = () => {
if (!A6 || A6.cu) return; haptic(); const p = $(".e6-p", A6.root), v = document.createElement("div"); v.className = "e7-cu"; N7W = 1;
v.innerHTML = '<b class="n7-ct">Custom Duration</b><button class="e6-gl n7-bk" data-a="n7cb" aria-label="Back">' + N6I.back + '</button><button class="e6-gl n7-ok" data-a="n7cok" aria-label="Done">' + N6I.tick + '</button><div class="n7-wl"><i></i><div class="n7-ws"><u></u>' + [...Array(90)].map((_, i) => "<span>" + lvPl(i + 1, "day") + "</span>").join("") + '<u></u></div></div><p class="n7-w1"></p><p class="n7-w2">You can pause for up to 90 days and resume at any time.</p>';
p.appendChild(v); A6.cu = v; const s = $(".n7-ws", v), sp = $$("span", s);
const draw = () => { const y = s.scrollTop, m = Math.round(y / 30); for (let i = Math.max(0, m - 7); i <= Math.min(89, m + 7); i++) { const o = i * 30 - y, f = Math.max(-1.55, Math.min(1.55, o / 92)), e = sp[i]; e.style.transform = "translateY(" + (92 * Math.sin(f) - o).toFixed(1) + "px) rotateX(" + (-f * 57.3).toFixed(1) + "deg)"; e.style.opacity = Math.max(0, Math.abs(o) < 15 ? 1 : .62 * Math.cos(f) + .02).toFixed(2); }
const n = Math.max(1, Math.min(90, m + 1)); if (n !== N7W || !$(".n7-w1", v).textContent) { N7W = n; $(".n7-w1", v).textContent = "Your score will be paused starting today and will resume on " + n7day(n4add(N4REAL, n)) + "."; if (navigator.vibrate) navigator.vibrate(3); } };
s.addEventListener("scroll", draw, { passive: true }); s.addEventListener("click", e => { const i = sp.indexOf(e.target); if (i >= 0) s.scrollTo({ top: i * 30, behavior: n6still() ? "auto" : "smooth" }); }); draw(); void v.offsetHeight; A6.root.classList.add("cu");
};
ACT.n7cb = () => { if (!A6 || !A6.cu) return; haptic(); const v = A6.cu; A6.cu = null; A6.root.classList.remove("cu"); setTimeout(() => v.remove(), 520); };
ACT.n7cok = () => { if (!A6 || !A6.cu) return; haptic(); n7pauseTo(n4add(N4REAL, N7W - 1)); };
let N7G = 6;
function n7goalSheet() {
N7G = n4c().goal; n7sheet(n7dt("Weekly Goal", "How many days you want to train each week.") + '<div class="n7-go"><button class="n7-pm" data-a="n7gs" data-v="-1" aria-label="Less"><svg viewBox="0 0 44 44"><path d="M13.5 22h17"/></svg></button><p><b></b><span>days a week</span></p><button class="n7-pm" data-a="n7gs" data-v="1" aria-label="More"><svg viewBox="0 0 44 44"><path d="M13.5 22h17M22 13.5v17"/></svg></button></div><button class="e6-go" data-a="n7gok">Change Goal</button>', "e7-gl"); n7gdraw();
}
function n7gdraw() { if (!A6) return; const r = A6.root; $(".n7-go b", r).textContent = N7G; $$(".n7-pm", r).forEach(b => { b.disabled = b.dataset.v < 0 ? N7G <= 3 : N7G >= 7; }); $(".e6-go", r).disabled = N7G === n4c().goal; }
ACT.n7gs = el => { const v = Math.max(3, Math.min(7, N7G + +el.dataset.v)); if (v === N7G) return; N7G = v; haptic(); n7gdraw(); };
ACT.n7gok = () => { haptic(); const g = N7G; a6close(() => { n4save({ goal: g }); }); };
ACT.e6hp = () => { haptic(); e6hEnd(n7pauseSheet); };
ACT.e6hg = () => { haptic(); e6hEnd(n7goalSheet); };
const N6WK = "nitfit:sky", n6tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "";
let N6W = null, N6WX = null, N6WB = 0;            // N6WX: tests set a sky here, like { k: "rain", q: .7 }
try { N6W = JSON.parse(localStorage.getItem(N6WK) || "null"); } catch (_) {}
const n6won = () => !!(N6W && N6W.on && N6W.lat != null && N6W.z === n6tz());   // another time zone = another place: he is asked again
function n6wsave() { try { localStorage.setItem(N6WK, JSON.stringify(N6W || {})); } catch (_) {} }
function n6wsky(c, cl) {
const R = (n, q) => ({ k: "rain", q, n });
if (c >= 95) return { k: "storm", q: 1, n: "Thunder" };
if (c === 45 || c === 48) return { k: "fog", q: 1, n: "Fog" };
if (c >= 71 && c <= 77 || c === 85 || c === 86) return { k: "snow", q: c === 75 || c === 86 ? 1 : c === 73 ? .75 : .5, n: "Snow" };
if (c >= 51 && c <= 57) return R("Drizzle", .35);
if (c >= 61 && c <= 67 || c >= 80 && c <= 82) return c === 65 || c === 67 || c === 82 ? R("Heavy rain", 1) : c === 63 || c === 81 ? R("Rain", .75) : R("Light rain", .5);
if (c === 3 || cl >= 80) return { k: "cloud", q: 1, n: "Cloudy" };
if (c === 2 || cl >= 35) return { k: "part", q: 1, n: "Partly cloudy" };
return { k: "clear", q: 0, n: "Clear" };
}
function n6wnow() {
if (N6WX) return N6WX; if (!n6won() || !N6W.w) return null;
const a = Date.now() - N6W.w.at; return a >= -6e4 && a < 2 * 36e5 ? n6wsky(N6W.w.c, N6W.w.n) : null;
}
async function n6wget(now) {
if (!n6won() || N6WB || document.hidden) return; const t = Date.now();
if (!now && (t - ((N6W.w || {}).at || 0) < 30 * 6e4 || t - (N6W.tr || 0) < 10 * 6e4)) return;
N6WB = 1; N6W.tr = t; const ac = new AbortController(), to = setTimeout(() => ac.abort(), 8000);
try {
const r = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + N6W.lat + "&longitude=" + N6W.lon + "&current=weather_code,cloud_cover,is_day&daily=sunrise,sunset&timeformat=unixtime&timezone=auto&forecast_days=1", { signal: ac.signal, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" });
const j = r.ok ? await r.json() : null, c = j && j.current, d = j && j.daily;
if (c && Number.isFinite(c.weather_code) && n6won()) { N6W.w = { at: t, c: c.weather_code, n: +c.cloud_cover || 0, rise: d && d.sunrise ? d.sunrise[0] * 1000 : 0, set: d && d.sunset ? d.sunset[0] * 1000 : 0 }; n6wsave(); n6wshow(); }
} catch (_) {} finally { clearTimeout(to); N6WB = 0; }
}
function n6wx(w) {
if (!w || w.k === "clear") return ""; const alt = n6sun().alt, day = alt > -9, nt = alt < -3, k = w.k, q = ' style="opacity:' + (.25 + .75 * w.q).toFixed(2) + '"';
const sky = (day ? '<div class="vl"><i></i>' + (/rain|storm|snow/.test(k) ? "" : "<i></i>") + '</div><i class="gw"></i>' : "") + (nt && k !== "fog" ? '<div class="nc">' + (k !== "part" ? '<i class="ov"></i>' : "") + (k === "part" || k === "cloud" ? '<i class="c1"></i><i class="c2"></i>' : "") + "</div>" : "");
const rain = '<span class="rn"' + q + "><i></i>" + (w.q > .4 ? "<i></i>" : "") + "</span>";
return (k === "storm" ? '<i class="fl"></i>' : "") + sky + (k === "fog" ? '<i class="fg"></i><i class="fg b"></i>' : k === "snow" ? '<span class="sn"' + q + "><i></i><i></i></span>" : k === "rain" || k === "storm" ? rain : "");
}
const n6wcls = w => w && w.k !== "clear" ? " n6w n6w-" + w.k : "";
function n6wshow() {   // the sky on the page changes in place, nothing else is drawn again. The card on Home never shows weather (15.49)
const w = n6wnow(); document.querySelectorAll(".n6-spage").forEach(e => { e.className = e.className.replace(/ n6w(-\w+)?(?= |$)/g, "") + n6wcls(w); const x = e.querySelector(".n6-wx"), h = n6wx(w); if (x && x.innerHTML !== h) x.innerHTML = h; });
if (typeof n6sunTick === "function") n6sunTick(); const l = $("#page .n6-wl"), t = n6wlab(); if (l && l.textContent !== t) l.textContent = t; n6wrow();
}
const n6wlab = () => { const w = n6wnow(); return w ? " · " + w.n : ""; };
let N6IO = null;
function n6wpause() {
if (!N6IO && "IntersectionObserver" in window) N6IO = new IntersectionObserver(L => L.forEach(x => { x.target.__off = !x.isIntersecting; n6widle(x.target); }));
document.querySelectorAll(".n6-sky").forEach(e => { if (!e.__io && N6IO) { e.__io = 1; N6IO.observe(e); } n6widle(e); });
}
const n6widle = e => e.classList.toggle("n6-idle", !!e.__off || (!!PAGE && !e.closest("#page")));
const N6WIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.6V3.8M6.6 7.8L5.3 6.5M17.4 7.8l1.3-1.3M8.3 11.2a3.9 3.9 0 0 1 7.5-.9"/><path d="M7.6 19.5h8.9a3.4 3.4 0 0 0 .4-6.8 4.9 4.9 0 0 0-9.4-.7 3.8 3.8 0 0 0 .1 7.5z"/></svg>';
function n6wrow() { const e = $("#page .n6-wask"); if (e) { const show = !n6won() && !(N6W && N6W.no) && "geolocation" in navigator; e.hidden = !show; } }
const n6wask = () => '<button class="n6-wask" data-a="n6wgo"' + (n6won() || (N6W && N6W.no) || !("geolocation" in navigator) ? " hidden" : "") + ">" + N6WIC + "Show the real weather</button>";
let N6WASK = 0;
function n6wstart() {
if (N6WASK || !("geolocation" in navigator)) return; N6WASK = 1;
navigator.geolocation.getCurrentPosition(p => { N6WASK = 0; const r = v => Math.round(v * 10) / 10;
N6W = { on: 1, lat: r(p.coords.latitude), lon: r(p.coords.longitude), z: n6tz() }; N6PLACE = null; n6wsave(); haptic(); n6wshow(); n6wtogdraw(); n6wget(true); },
() => { N6WASK = 0; N6W = { on: 0, no: 1 }; n6wsave(); n6wtogdraw(); const e = $("#page .n6-wask"); if (e) { e.textContent = "No location, so the sky follows the clock"; e.disabled = true; setTimeout(n6wrow, 4000); } }, { enableHighAccuracy: false, maximumAge: 36e5, timeout: 20000 });
}
ACT.n6wgo = () => { haptic(); n6wstart(); };
ACT.n6wtog = () => { haptic(); if (n6won()) { N6W = { on: 0, no: 1 }; N6PLACE = null; n6wsave(); n6wshow(); n6wtogdraw(); } else n6wstart(); };
function n6wtogdraw() { const b = $('#page [data-a="n6wtog"]'); if (b) b.classList.toggle("n4-on", n6won()); }
document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(n6wget, 600); });
let N6LITE = 0, N6LOOK = 0;
function n6wlook() {
if (N6LITE || N6LOOK || !$("#page .n6w-rain,#page .n6w-snow,#page .n6w-storm") || document.hidden) return; N6LOOK = 1;
setTimeout(() => { let l = 0, n = 0, late = 0, t0 = performance.now(); const k = t => { if (l) { n++; if (t - l > 26) late++; } l = t; if (performance.now() - t0 < 900) return requestAnimationFrame(k);
N6LOOK = 0; if (n > 8 && !document.hidden && late / n > .2) { N6LITE = 1; document.documentElement.classList.add("n6lite"); let to = 0; document.addEventListener("scroll", () => { const e = $("#page .n6-sky"); if (!e) return; e.classList.add("n6-hold"); clearTimeout(to); to = setTimeout(() => e.classList.remove("n6-hold"), 140); }, { capture: true, passive: true }); } }; requestAnimationFrame(k); }, 1000);
}
let N6NOW = null;                                  // tests set a time here
const N6ZONE = { "Asia/Kathmandu": [27.7, 85.3], "Asia/Katmandu": [27.7, 85.3], "Australia/Sydney": [-33.9, 151.2], "Australia/Melbourne": [-37.8, 145], "Australia/Brisbane": [-27.5, 153], "Australia/Perth": [-32, 115.9], "Australia/Adelaide": [-34.9, 138.6],
"Australia/Hobart": [-42.9, 147.3], "Australia/Darwin": [-12.5, 130.8], "Pacific/Auckland": [-36.8, 174.8], "Asia/Kolkata": [23, 80], "Asia/Calcutta": [23, 80], "Asia/Dubai": [25.2, 55.3], "Asia/Qatar": [25.3, 51.5], "Asia/Singapore": [1.4, 103.8],
"Asia/Bangkok": [13.8, 100.5], "Asia/Kuala_Lumpur": [3.1, 101.7], "Asia/Hong_Kong": [22.3, 114.2], "Asia/Tokyo": [35.7, 139.7], "Asia/Seoul": [37.6, 127], "Asia/Shanghai": [31.2, 121.5], "Europe/London": [51.5, -.1], "America/New_York": [40.7, -74],
"America/Chicago": [41.9, -87.6], "America/Denver": [39.7, -105], "America/Los_Angeles": [34.1, -118.2], "America/Toronto": [43.7, -79.4] };
let N6PLACE = null;
function n6place(t) {   // about where he is. A zone not in the list: longitude from its winter clock, latitude from its part of the world
const z = Intl.DateTimeFormat().resolvedOptions().timeZone || "", y = new Date(t).getFullYear(); if (N6PLACE && N6PLACE.z === z) return N6PLACE;
if (n6won()) return N6PLACE = { z, lat: N6W.lat, lon: N6W.lon };   // he shares his place (weather.js)
const p = N6ZONE[z], off = -Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) / 60;
return N6PLACE = p ? { z, lat: p[0], lon: p[1] } : { z, lat: { Europe: 48, America: 35, Australia: -33, Pacific: -18, Africa: 5, Asia: 25, Atlantic: 35, Indian: -10 }[z.split("/")[0]] || 25, lon: off * 15 };
}
function n6phase(t) {
const T = (t / 864e5 + 2440587.5 + 8e-4 - 2451545) / 36525, R = Math.PI / 180, S = x => Math.sin(x * R);
const D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F = 93.272095 + 483202.0175233 * T, E = 1 - .002516 * T;
const moon = 6.288774 * S(m) + 1.274027 * S(2 * D - m) + .658314 * S(2 * D) + .213618 * S(2 * m) - .185116 * E * S(M) - .114332 * S(2 * F) + .058793 * S(2 * D - 2 * m) + .057066 * E * S(2 * D - M - m) + .053322 * S(2 * D + m) + .045758 * E * S(2 * D - M)
- .040923 * E * S(M - m) - .03472 * S(D) - .030383 * E * S(M + m) + .015327 * S(2 * D - 2 * F) - .012528 * S(m + 2 * F) + .01098 * S(m - 2 * F) + .010675 * S(4 * D - m) + .010034 * S(3 * m) + .008548 * S(4 * D - 2 * m);
const sun = (1.914602 - .004817 * T) * S(M) + .019993 * S(2 * M) + .000289 * S(3 * M);
return (((D + moon - sun - .0057) / 360) % 1 + 1) % 1;
}
function n6sun(t) {
t = t || N6NOW || Date.now(); const P = n6place(t), R = Math.PI / 180, d = new Date(t), day = (t - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5, B = 2 * Math.PI * (day - 81) / 364;
const dec = 23.44 * Math.sin(2 * Math.PI * (284 + day) / 365) * R, eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), la = P.lat * R;
let h = (((t % 864e5) / 6e4 + 4 * P.lon + eot) / 4 - 180) % 360; if (h < -180) h += 360; if (h > 180) h -= 360;
const W = n6won() && N6W.w; let fix = null; if (W && W.rise && W.set > W.rise) { const dd = Math.round((t - (W.rise + W.set) / 2) / 864e5) * 864e5; fix = [W.rise + dd, W.set + dd]; }
const sa = h => Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(h * R)) / R;
const h0 = Math.acos(Math.max(-1, Math.min(1, (Math.sin(-.833 * R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec))))) / R;
if (fix) { const v = ((t - fix[0]) / (fix[1] - fix[0]) * 2 - 1) * h0; if (Math.abs(v - h) < 12) h = v; }
const hn = h > 0 ? h : h + 360;
return { alt: sa(h), top: Math.max(8, sa(0)), f: (h + h0) / (2 * h0 || 1), n: Math.max(0, Math.min(1, (hn - h0) / (360 - 2 * h0 || 1))), pm: h > 0, moon: n6phase(t), south: P.lat < 0 };
}
const n6mx = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), n6cl = v => Math.max(0, Math.min(1, v)), n6rgb = (c, a) => "rgba(" + c.join() + "," + (+a).toFixed(3) + ")";
function n6skyVars(g, s) {
const low = n6cl(1 - s.alt / 24), tw = n6cl(1 + s.alt / 9), nt = n6cl((-s.alt - 3) / 6), warm = Math.pow(low, 1.25), up = Math.sin(Math.max(0, s.alt) * Math.PI / 180) / Math.sin(s.top * Math.PI / 180);
const at = (f, h) => { f = Math.max(-.02, Math.min(1.02, f)); if (!g.arch) return g.x0 + (g.x1 - g.x0) * f; const L = f < .5, a = L ? g.x0 : g.x1, b = L ? g.s0 : g.s1, y = g.hz - (g.hz - g.up) * n6cl(h);
if (y > g.yb) { const k = n6cl(h / .34); return a + (b - a) * k * (2 - k); } return 50 + (b - 50) * Math.sqrt(Math.max(0, 1 - Math.pow((g.yb - y) / (g.yb - g.up), 2))); };
const r = g.r1 + (g.r0 - g.r1) * Math.pow(low, 1.5), x = at(s.f, up), y = s.alt >= 0 ? g.hz - (g.hz - g.up) * up : g.hz + n6cl(-s.alt / 5) * (r + 6);
const A = n6mx([255, 250, 243], s.pm ? [255, 196, 146] : [255, 222, 196], warm), Z = n6mx([255, 234, 216], s.pm ? [255, 112, 66] : [255, 162, 118], warm), G = n6mx([255, 206, 170], s.pm ? [255, 104, 52] : [255, 150, 100], warm);
const nh = Math.sin(Math.PI * n6cl(s.n)), nx = at(s.n, nh), ny = g.hz - (g.hz - g.up) * nh;
return { "--x": x.toFixed(2) + "%", "--y": y.toFixed(1) + "px", "--r": r.toFixed(1) + "px", "--a": n6rgb(A, 1), "--z": n6rgb(Z, 1), "--g1": n6rgb(G, (.30 + .34 * warm) * tw), "--g2": n6rgb(G, (.055 + .15 * warm) * tw), "--gr": (g.gl * (1 - .12 * warm)).toFixed(0) + "px",
"--sk": n6rgb(n6mx([255, 222, 196], G, warm), .075 * tw * (1 - warm * .4)), "--po": n6rgb(n6mx(n6mx([255, 226, 204], G, warm), [186, 196, 222], nt), (.10 + .16 * warm) * tw + .05 * nt), "--px": (x * (1 - nt) + nx * nt).toFixed(1) + "%", "--so": s.alt > -5 ? 1 : 0, "--nt": nt.toFixed(2), "--ca": n6rgb(n6mx(n6mx([214, 211, 208], s.pm ? [255, 172, 124] : [255, 200, 164], warm * tw), [112, 115, 130], nt), 1), "--cb": n6rgb(n6mx(n6mx([112, 110, 112], s.pm ? [92, 50, 46] : [108, 78, 70], warm * tw), [46, 48, 58], nt), 1), "--mx": nx.toFixed(2) + "%", "--my": ny.toFixed(1) + "px" };
}
const N6SKY = { card: { hz: 160, up: 114, x0: 20, x1: 80, r1: 10.5, r0: 16, gl: 84, m: 7.5 }, page: { hz: 0, up: 0, x0: 14, x1: 86, s0: 7.7, s1: 92.3, yb: 158, r1: 16, r0: 28, gl: 200, m: 13, arch: 1 } };
const n6st = v => Object.keys(v).map(k => k + ":" + v[k]).join(";");
function n6moon(r, p, south) {   // only the lit part for p, waxing on the right: the dark side is just sky. South of the equator everything stands upside down
const wax = p < .5, k = Math.cos(2 * Math.PI * p); if (k > .985) return "";   // new moon: nothing to see but stars
const rx = Math.abs(k) * r, s1 = wax ? 1 : 0, s2 = (k > 0) === wax ? 0 : 1, id = "n6m" + r * 10;
const lit = "M" + r + " 0A" + r + " " + r + " 0 0 " + s1 + " " + r + " " + 2 * r + "A" + rx.toFixed(2) + " " + r + " 0 0 " + s2 + " " + r + " 0Z", im = '<image href="pictures/weather/moon.webp" width="' + 2 * r + '" height="' + 2 * r + '"';
return '<svg class="n6-mo" viewBox="0 0 ' + 2 * r + " " + 2 * r + '" style="--tl:' + (south ? 162 : -18) + 'deg"><defs><clipPath id="' + id + 'c"><circle cx="' + r + '" cy="' + r + '" r="' + r + '"/></clipPath><filter id="' + id + 'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="' + r * .05 + '"/></filter>'
+ '<mask id="' + id + 'm"><path d="' + lit + '" fill="#fff" stroke="#fff" stroke-width="' + r * .03 + '" filter="url(#' + id + 'f)"/></mask></defs>'
+ '<g clip-path="url(#' + id + 'c)"><g class="l" mask="url(#' + id + 'm)">' + im + '/><rect width="' + 2 * r + '" height="' + 2 * r + '" fill="#FFFAF0" opacity="' + (.5 * Math.pow((1 + k) / 2, 1.5)).toFixed(2) + '"/></g></g></svg>';   // a thin moon is brighter to the eye
}
const N6STARS = { card: [[74, 30, 1.5], [91, 45, 1], [83, 59, 1], [9, 76, 1], [62, 84, 1], [93, 80, 1.5], [33, 91, 1]], page: [[9, 38, 1.5], [21, 47, 1], [92, 36, 1], [84, 45, 1.5], [6, 66, 1], [16, 80, 1.5], [94, 71, 1], [83, 84, 1], [60, 31, 1], [30, 34, 1]] };   // never behind the words
function n6halo(s, r) { const f = (1 - Math.cos(2 * Math.PI * s.moon)) / 2, d = (s.moon < .5 ? 1 : -1) * r * .8 * (1 - f), a = (s.south ? 162 : -18) * Math.PI / 180; return (f < .02 ? 0 : .2 + .8 * f).toFixed(2) + ";--ex:" + (d * Math.cos(a)).toFixed(1) + "px;--ey:" + (d * Math.sin(a)).toFixed(1) + "px"; }
function n6sky(kind, on, g) {
const G = Object.assign({}, N6SKY[kind], g), s = n6sun(), w = kind === "card" ? null : n6wnow(); setTimeout(() => { n6wpause(); n6wlook(); }, 60);
return '<div class="n6-sky n6-s' + kind + (on ? " n6-on" : "") + n6wcls(w) + '" data-g=\'' + JSON.stringify(G) + "' style=\"" + n6st(n6skyVars(G, s)) + ";--h:" + G.hz + 'px"><div class="n6-air"><u></u><b>' + N6STARS[kind].map(q => '<i style="left:' + q[0] + "%;top:" + q[1] + "%;width:" + q[2] + "px;height:" + q[2] + 'px"></i>').join("") + '</b><i class="n6-ml" style="--lt:' + n6halo(s, G.m) + '"></i><i class="n6-gr"></i><div class="n6-lo"><i class="n6-sun"></i>' + n6moon(G.m, s.moon, s.south) + '</div><div class="n6-wx">' + n6wx(w) + '</div></div></div>';
}
function n6sunTick() {
if (document.hidden) return; const L = document.querySelectorAll(".n6-sky:not(.n6-fix)"); if (!L.length) return; const s = n6sun();
L.forEach(e => { const v = n6skyVars(JSON.parse(e.dataset.g), s); for (const k in v) e.style.setProperty(k, v[k]); });
}
setInterval(() => { n6sunTick(); if (document.querySelector(".n6-spage")) { n6wget(); if (n6won()) n6wshow(); } }, 60000);
document.addEventListener("visibilitychange", n6sunTick); addEventListener("pageshow", n6sunTick);
N6CARD.weighin = () => {
const w = n4wmap()[N4TODAY], on = w != null || N6SMP;
return '<a class="n4-card n4-mini n4-ins n4-k-weigh n6-wi" data-a="n4go" data-k="n4weighin">' + n6sky("card", on) + '<b class="n4-ct">Weigh-in</b>' + N4CHV + '<span class="n4-cs">Today</span>' + (on ? n6n((w == null ? 60.9 : w).toFixed(1), "kg") : '<b class="n4-big n6-ny">Not yet</b>') + "</a>";
};
const n6lit = () => n4wmap()[n4wsel0()] != null && (n4ws().wv == null || n4ws().wv === n4wmap()[n4wsel0()]);
{ const _b = n4wiBody; n4wiBody = function () { const h = _b.apply(this, arguments); return n6red() ? h : h.replace('<div class="n4-wih"', '<div class="n6-hr">' + n6sky("page", n6lit(), { hz: 376, up: 128 }) + '</div><div class="n4-wih n6-wh"'); }; }
{ const _t = n4wtop; n4wtop = function () { const r = _t.apply(this, arguments), e = $("#page .n6-spage"); if (e) e.classList.toggle("n6-on", n6lit()); return r; }; }
{ const _b = n4wiBody; n4wiBody = function () { const h = _b.apply(this, arguments); setTimeout(n6wget, 900); return n6red() ? h : h.replace(/(<div[^>]*data-w="?ib"?[^>]*>(?:<button[^>]*>[^<]*<\/button>)?<\/div>)/, "$1" + n6wask()); }; }
{ const _rp = renderPage; renderPage = function () { const r = _rp.apply(this, arguments); n6wpause(); return r; }; }
const N7KEEP = /^n4(score|sets|ex|workouts|mon|scale|wgrp|lats|sdelts|steps|sleep|m_\w+|h_.+)$|^wlog$/;
const n7ok = p => !!(p && p._dom && p._dom.ev === EV.length && p._dom.gen === PGEN && p._dom.day === today());
function n7away(pg) {   // the page's own nodes, moved into a layer that looks just like #page
const h = document.createElement("div"); h.id = "page"; h.className = "scr on pg-under"; h.dataset.c = pg.dataset.c || ""; h.setAttribute("aria-hidden", "true"); h.style.cssText = "z-index:29;box-shadow:none;transition:none";
const y = pg.scrollTop; pg.querySelectorAll(".n4-list").forEach(l => { l.style.contentVisibility = "visible"; });   // real heights, so it stands at the same spot
while (pg.firstChild) h.appendChild(pg.firstChild); return { h, y, ev: EV.length, gen: PGEN, day: today() };
}
{ const _op = openPage; openPage = function (p) { const o = PAGE; if (o && N7KEEP.test(o.kind)) o._dom = n7away($("#page")); const r = _op.apply(this, arguments); if (o && o._dom) o._y = o._dom.y; return r; }; }
{ const _pb = ACT.pageBack; ACT.pageBack = function () {
const P = STACK[STACK.length - 1]; if (!n7ok(P)) { if (P && P._dom) { P._dom.h.remove(); P._dom = null; } return _pb.apply(this, arguments); }
const D = P._dom, rp = renderPage; P._dom = null;
renderPage = function () { const pg = $("#page"); pg.textContent = ""; while (D.h.firstChild) pg.appendChild(D.h.firstChild); D.h.remove(); pg.dataset.c = D.h.dataset.c; edgeBind(pg); if (typeof n6wpause === "function") n6wpause(); };
let r; try { r = _pb.apply(this, arguments); } finally { renderPage = rp; }
const pg = $("#page"); pg.scrollTop = D.y; if (/^n4h_/.test(P.kind)) requestAnimationFrame(iwStack); return r; }; }
const N7PICS = {}; function n7pic(u) { if (N7PICS[u]) return; const im = N7PICS[u] = new Image(); im.src = u; if (im.decode) im.decode().catch(() => {}); }
setTimeout(() => { try { ["pictures/cards/lats-large.webp", "pictures/cards/sidedelts-large.webp"].forEach(n7pic); [...new Set(Object.values(S.sets).slice(-1200).map(x => x.exId))].slice(0, 90).forEach(id => n7pic(exThumbSrc(id))); } catch (e) { console.error(e); } }, 1800);
const HPON = "switch" in HTMLInputElement.prototype || /[?&]hp=1/.test(location.search);
function hpAdd(root) {
if (!root.querySelectorAll) return; const L = root.matches && root.matches("[data-a]") ? [root] : []; root.querySelectorAll("[data-a]").forEach(e => L.push(e));
L.forEach(e => { const t = e.tagName; if (e.dataset.a === "n4wtype" || t === "INPUT" || t === "SELECT" || t === "TEXTAREA" || t === "LABEL" || t === "IMG" || e.namespaceURI !== "http://www.w3.org/1999/xhtml") return;
const h = e.classList.contains("e6-c") ? e.firstElementChild || e : e, c = h.lastElementChild; if (c && c.className === "hp" || h.querySelector(":scope > .hp")) return; if (e.querySelector("input,textarea,select,[contenteditable]")) return;   // a row he types in stays a row he types in
const l = document.createElement("label"); l.className = "hp"; l.setAttribute("aria-hidden", "true"); l.innerHTML = '<input type="checkbox" switch tabindex="-1">'; e.classList.add("hph"); h.insertBefore(l, h !== e && h.querySelector(":scope > .e6-x") || null); });   // in edit mode the minus stays on top of its card's label
}
if (HPON) {
const de = document.documentElement, on = () => de.classList.toggle("hpoff", !!S && !setOn("vibe", true));
new MutationObserver(M => { for (const m of M) if (m.target.nodeType === 1 && m.target.className !== "hp") { if (m.target.matches("[data-a]")) hpAdd(m.target); for (const n of m.addedNodes) if (n.nodeType === 1 && n.className !== "hp") hpAdd(n.parentElement && n.parentElement.matches("[data-a]") ? n.parentElement : n); } }).observe(document.body, { childList: true, subtree: true });
hpAdd(document.body); on();
{ const _t = ACT.setTog; ACT.setTog = function () { const r = _t.apply(this, arguments); on(); return r; }; }
{ const _r = render; render = function () { const r = _r.apply(this, arguments); on(); return r; }; }
window.addEventListener("click", e => {
const t = e.target; if (!t || !t.closest) return;
if (t.tagName === "INPUT" && t.parentNode && /^hp0?$/.test(t.parentNode.className)) { e.stopImmediatePropagation(); return; }   // the switch itself: nothing else may hear it
if (t.className === "hp0") { e.stopImmediatePropagation(); return; }
if (t.className !== "hp") return;
let b = t.parentNode; e.stopImmediatePropagation(); if (!b) return;
if (b.querySelector("[data-a]")) for (const x of document.elementsFromPoint(e.clientX, e.clientY)) { const q = x.closest("[data-a]"); if (q && q !== b && b.contains(q)) { b = q; break; } if (q === b && x.className !== "hp") break; } HAPTAP = Date.now();
{ const r = b.getBoundingClientRect(), X = e.clientX, Y = e.clientY; if (e.detail && (X < r.left - 2 || X > r.right + 2 || Y < r.top - 2 || Y > r.bottom + 2)) { const q = document.elementsFromPoint(X, Y).filter(x => x.className !== "hp").map(x => x.closest("[data-a]")).find(Boolean); if (!q) return; b = q; } }
setTimeout(() => { if (b.isConnected) b.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: e.detail || 1, clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY })); }, 0);
}, true);
}