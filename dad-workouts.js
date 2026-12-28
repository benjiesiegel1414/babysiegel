/* Dad's Workout: 4 days a week, about 40 minutes each, upper-body focused with gentle lower-body work.
   Equipment: dumbbells (15, 25, 30, 40, 50), barbell up to 225, cable crossover, lat pulldown machine, pull-up bar.
   Back day starts from his own numbers (Dec 27, 2026): close-grip pulldown 5x12 at 180, shrugs 5x10 at 135, pull-ups 10 sets of 2, upright rows 3x12 at 65, dumbbell curls 4x8 with 30s.
   The plan gets slightly harder every week:
     - "double" moves add one rep per set each week, then add weight and drop back to the starting reps.
     - "ladder" moves do the same but step up to the next dumbbell size.
     - "reps" moves add reps each week, then add a set.
   DAD_START is the Monday that Week 1 begins. Change the numbers below any time. */
(function(){
  var START = "2026-12-28";
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  var now = new Date(), s = START.split("-"), st = new Date(+s[0], +s[1] - 1, +s[2]);
  var week = Math.max(1, Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - st) / 6048e5) + 1);
  var k = week - 1;

  function dbl(w0, step, r0, r1, cap){            // barbell / cable style
    var span = r1 - r0 + 1, w = w0 + step * Math.floor(k / span), r = r0 + (k % span);
    if (cap && w > cap) { w = cap; r = r1; }
    return { w: w, r: r };
  }
  function ladder(list, r0, r1){                  // fixed dumbbell sizes
    var span = r1 - r0 + 1, i = Math.floor(k / span);
    if (i >= list.length) return { w: list[list.length - 1], r: r1, top: true };
    return { w: list[i], r: r0 + (k % span) };
  }
  function reps(r0, r1, sets, maxSets){           // bodyweight / light work
    var span = r1 - r0 + 1, extra = Math.floor(k / span), s2 = Math.min(maxSets, sets + extra);
    return { r: s2 === maxSets && extra > maxSets - sets ? r1 : r0 + (k % span), s: s2 };
  }
  // Pull-ups: starts at 10 sets of 2 (his hard day). Each week two more sets become 3s, then it moves to 8 sets of 3 building to 4s, and so on.
  function pullups(){
    var per = 2, sets = 10, kk = k;
    while (kk >= 6) { kk -= 6; per += 1; sets = Math.max(5, sets - 2); }
    var up = Math.min(sets, kk * 2);
    return { id: "pullups", emoji: "🆙", name: "Pull-Ups", detail: (up ? "First " + up + " sets: " + (per + 1) + " reps, the rest " + per : "Full hang to chin over the bar") + " · rest 45 to 60 seconds", type: "sets", sets: sets, reps: up >= sets ? per + 1 : per };
  }
  // Dumbbell curls: 30s for 4x8 building to 12, then a 5th set, then the 40s.
  function curls(){
    var o;
    if (k < 5) o = { w: 30, s: 4, r: 8 + k };
    else if (k < 9) o = { w: 30, s: 5, r: 9 + (k - 5) };
    else o = { w: 40, s: 4, r: Math.min(10, 5 + (k - 9)) };
    return { id: "db-curl", emoji: "💪", name: "Dumbbell Curls", detail: o.w + " lb in each hand · no swinging", type: "sets", sets: o.s, reps: o.r };
  }
  var warm = { id: "warm", emoji: "🚶", name: "5-Minute Walk + Arm Circles", detail: "Easy pace, loosen the shoulders", type: "check" };
  function bar(id, emoji, name, sets, p, note){ return { id: id, emoji: emoji, name: name, detail: p.w + " lb" + (note ? " · " + note : ""), type: "sets", sets: sets, reps: p.r }; }
  function db(id, emoji, name, sets, p, note){ return { id: id, emoji: emoji, name: name, detail: p.w + " lb " + (note || "in each hand") + (p.top ? " · slow 3-second lowering" : ""), type: "sets", sets: sets, reps: p.r }; }
  function cab(id, emoji, name, sets, r0, r1, note){ var span = r1 - r0 + 1, lvl = Math.floor(k / span); return { id: id, emoji: emoji, name: name, detail: (lvl ? "Up " + lvl + (lvl === 1 ? " plate" : " plates") + " from where you started" : "Pick a weight that leaves 2 reps in the tank") + (note ? " · " + note : ""), type: "sets", sets: sets, reps: r0 + (k % span) }; }
  function bw(id, emoji, name, sets, r0, r1, maxSets, note, unit){ var p = reps(r0, r1, sets, maxSets); return { id: id, emoji: emoji, name: name, detail: note, type: "sets", sets: p.s, reps: unit ? p.r + unit : p.r }; }

  window.DAD_START = START;
  window.DAD_WEEK = week;
  window.DAD_WORKOUTS = [
    { id: "A", title: "Chest & Tris", moves: [
      warm,
      bar("bench", "🏋️", "Barbell Bench Press", 4, dbl(155, 10, 8, 10, 205), "rest 90 seconds"),
      cab("cable-press", "💪", "Standing Cable Chest Press", 3, 12, 15, "one foot forward, press straight out"),
      cab("fly", "🦅", "Cable Fly, High to Low", 3, 12, 15, "squeeze for a second"),
      cab("pushdown", "⬇️", "Cable Triceps Pushdown", 3, 12, 15),
      db("oh-ext", "🔱", "Overhead Triceps Extension", 3, ladder([40, 50], 10, 12), "dumbbell, both hands"),
      { id: "pushups", emoji: "🔥", name: "Push-Ups", detail: "Finisher, 45 seconds rest. Last set: as many as you can" + (k >= 5 ? " · feet up on the bench" : ""), type: "sets", sets: k >= 3 ? 4 : 3, reps: Math.min(40, 25 + 2 * k) }
    ]},
    { id: "B", title: "Back & Bis", moves: [
      warm,
      pullups(),
      bar("cg-pulldown", "🧗", "Close-Grip Lat Pulldown", 5, dbl(180, 5, 12, 14), "pulldown machine · rest 75 seconds"),
      bar("shrugs", "🤷", "Barbell Shrugs", 5, dbl(135, 10, 10, 12, 225), "hold the top for a second"),
      bar("upright-row", "⬆️", "Barbell Upright Row", 3, dbl(65, 5, 12, 14, 95), "bar plus " + ((dbl(65, 5, 12, 14, 95).w - 45) / 2) + " a side · pull to mid-chest"),
      curls()
    ]},
    { id: "C", title: "Shoulders & Arms", moves: [
      warm,
      cab("cable-oh-press", "🙌", "Standing Cable Shoulder Press", 4, 10, 12, "low pulleys, both handles, press straight up"),
      cab("lat-raise", "🪽", "Cable Lateral Raise", 3, 12, 15, "each side"),
      cab("rear-delt", "🔙", "Rear Delt Cable Fly", 3, 15, 18, "cross the cables"),
      bar("cg-bench", "🏋️", "Close-Grip Bench Press", 3, dbl(135, 10, 8, 10, 185), "elbows tucked"),
      cab("cable-curl", "💪", "Cable Curl", 3, 12, 15),
      cab("rope-ext", "🪢", "Cable Overhead Triceps Extension", 3, 12, 15)
    ]},
    { id: "D", title: "Upper + Legs", moves: [
      warm,
      bar("bench-vol", "🏋️", "Bench Press, Lighter Day", 3, dbl(135, 5, 10, 12, 175), "smooth reps, no grinding"),
      cab("row-2", "↔️", "Standing Cable Row", 3, 12, 15, "both handles"),
      { id: "step-ups", emoji: "🪜", name: "Block Step-Ups", detail: "One leg at a time, up and down under control" + (k >= 6 ? " · hold the " + (k >= 12 ? 25 : 15) + " lb dumbbells" : " · bodyweight"), type: "sets", sets: 3, reps: (10 + (k % 6)) + " each" },
      db("calf", "🦶", "Standing Calf Raises", 3, ladder([25, 30, 40, 50], 15, 20)),
      bw("leg-raise", "🦵", "Side-Lying Leg Raises", 3, 15, 20, 4, "Each side, slow and controlled"),
      bw("dead-bug", "🐞", "Dead Bugs", 3, 8, 12, 3, "Each side, slow. Keep breathing")
    ]}
  ];
})();
