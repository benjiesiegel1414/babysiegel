/* Mama's Workout programs. She rotates through them in order (A, B, C, then back to A).
   type "check" = one tap when done; type "sets" = one bubble per set.
   MAMA_START = first day the monthly calendar counts (days before it stay blank).

   THE PLAN GETS A LITTLE HARDER EVERY WEEK (new week starts Monday):
     - Each move has a list of steps: [weight/detail, sets, reps]. "was" is what she did before Dec 30, 2026.
     - "odd" moves go up one step in weeks 2, 4, 6...; "even" moves in weeks 3, 5, 7... so only some moves change each week.
     - Steps stop going up at HOLD_FROM (28 weeks pregnant); from then on the numbers stay the same.
     - "Use last week's numbers" on the page sets localStorage mamaEasy to today's date and drops her back one week for the day.
   Equipment: dumbbells 15, 25, 30, 40, 50 lb and a barbell. No lying on the back, no stomach-focused moves. */
window.MAMA_START = "2026-12-21";
(function(){
  var WEEK1 = "2026-12-28", HOLD_FROM = "2027-03-26";
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  function day(s){ var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function weeks(d){ return Math.max(0, Math.floor((Math.round((d - day(WEEK1)) / 864e5)) / 7)); }
  var n = new Date(), today = new Date(n.getFullYear(), n.getMonth(), n.getDate());
  var iso = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
  var hold = today >= day(HOLD_FROM), week = weeks(today) + 1;
  var level = weeks(hold ? new Date(day(HOLD_FROM) - 864e5) : today), easy = false;
  try { easy = level > 0 && localStorage.getItem("mamaEasy") === iso; } catch (e) {}
  if (easy) level--;

  function at(o, lv){ var i = Math.floor((lv + (o.up === "odd" ? 1 : 0)) / 2); return o.steps[Math.min(i, o.steps.length - 1)]; }
  function say(s, o){ return (s[0] ? s[0] + ", " : "") + s[1] + " × " + s[2] + (o.sec ? "s" : ""); }
  function mv(o){
    var s = at(o, level), prev = level > 0 ? at(o, level - 1) : o.was, m = { id: o.id, anim: o.anim, name: o.name, type: "sets", sets: s[1], reps: s[2] + (o.sec ? "s" : "") };
    m.detail = [s[0], o.note].filter(Boolean).join(" · ");
    if (prev && !easy && say(prev, o) !== say(s, o)) m.was = prev[0] === s[0] ? prev[1] + " × " + prev[2] + (o.sec ? "s" : "") : say(prev, o).replace(/^N/, "n").replace(/^O/, "o");
    m.cues = o.cues;
    return m;
  }
  var walk = { id: "treadmill", anim: "walk", name: "Light Treadmill Walk", detail: "Warm-up, 5 to 10 minutes, easy pace", type: "check", cues: ["Stand tall, shoulders relaxed", "You should be able to chat the whole time"] };

  window.MAMA_WEEK = week; window.MAMA_LEVEL = level; window.MAMA_EASY = easy; window.MAMA_HOLD = hold; window.MAMA_TODAY = iso;
  window.MAMA_WORKOUTS = [
    { id: "A", title: "Workout A", moves: [
      walk,
      mv({ id: "sl-rows", anim: "row", name: "Stiff-Legged Barbell Rows", up: "odd", was: ["10 lb on each side", 4, 12],
        steps: [["10 lb on each side", 4, 13], ["10 lb on each side", 4, 14], ["10 lb on each side", 4, 15], ["15 lb on each side", 4, 12], ["15 lb on each side", 4, 13], ["15 lb on each side", 4, 14], ["15 lb on each side", 4, 15]],
        cues: ["Hips back, back flat, knees soft", "Pull the bar to your belly button", "Lower it slowly"] }),
      mv({ id: "bw-squats", anim: "dbsquat", name: "Dumbbell Squats", up: "even", was: ["No weight", 5, 15],
        steps: [["15 lb in each hand", 4, 12], ["15 lb in each hand", 4, 13], ["15 lb in each hand", 4, 14], ["15 lb in each hand", 4, 15], ["25 lb in each hand", 4, 10], ["25 lb in each hand", 4, 11], ["25 lb in each hand", 4, 12]],
        cues: ["Arms hang by your sides", "Sit back like there's a chair", "Push up through your heels"] }),
      mv({ id: "goblet", anim: "goblet", name: "Goblet Squats", up: "odd", was: ["30 lb dumbbell", 3, 12],
        steps: [["40 lb dumbbell", 3, 10], ["40 lb dumbbell", 3, 11], ["40 lb dumbbell", 3, 12], ["40 lb dumbbell", 4, 10], ["40 lb dumbbell", 4, 11], ["40 lb dumbbell", 4, 12]],
        cues: ["Hug one dumbbell to your chest", "Sit down between your knees", "Keep your chest up"] }),
      mv({ id: "lunges", anim: "lunge", name: "Standing In-Place Lunges", up: "even", note: "each leg", was: ["15 lb in each hand", 3, 12],
        steps: [["15 lb in each hand", 3, 13], ["15 lb in each hand", 3, 14], ["15 lb in each hand", 3, 15], ["15 lb in each hand", 4, 12], ["15 lb in each hand", 4, 13], ["25 lb in each hand", 3, 9], ["25 lb in each hand", 3, 10]],
        cues: ["Feet stay split the whole set", "Drop the back knee straight down", "Wobbly? Hold a wall with one hand"] })
    ]},
    { id: "B", title: "Workout B", moves: [
      walk,
      mv({ id: "db-deadlift", anim: "deadlift", name: "Dumbbell Deadlifts", up: "odd", was: ["25 lb in each hand", 4, 12],
        steps: [["30 lb in each hand", 4, 12], ["30 lb in each hand", 4, 13], ["30 lb in each hand", 4, 14], ["30 lb in each hand", 4, 15], ["40 lb in each hand", 4, 10], ["40 lb in each hand", 4, 11], ["40 lb in each hand", 4, 12]],
        cues: ["Bend your knees and push hips back", "Dumbbells slide down your legs", "Stand up tall and squeeze"] }),
      mv({ id: "sumo", anim: "sumo", name: "Sumo Squats", up: "even", was: ["One 40 lb dumbbell", 4, 12],
        steps: [["One 40 lb dumbbell", 4, 13], ["One 40 lb dumbbell", 4, 14], ["One 40 lb dumbbell", 4, 15], ["One 50 lb dumbbell", 4, 10], ["One 50 lb dumbbell", 4, 11], ["One 50 lb dumbbell", 4, 12]],
        cues: ["Feet wide, toes pointed out", "Dumbbell hangs in the middle", "Knees go out over your toes"] }),
      mv({ id: "rev-lunge", anim: "revlunge", name: "Reverse Lunges", up: "odd", note: "each leg", was: ["15 lb in each hand", 3, 10],
        steps: [["15 lb in each hand", 3, 11], ["15 lb in each hand", 3, 12], ["15 lb in each hand", 3, 13], ["15 lb in each hand", 4, 10], ["15 lb in each hand", 4, 11], ["15 lb in each hand", 4, 12]],
        cues: ["Step one foot back and drop down", "Push off to come back to standing", "Switch legs each time"] }),
      mv({ id: "calf", anim: "calf", name: "Standing Calf Raises", up: "even", was: ["20 lb in each hand", 3, 15],
        steps: [["25 lb in each hand", 3, 15], ["25 lb in each hand", 3, 17], ["25 lb in each hand", 3, 19], ["30 lb in each hand", 3, 15], ["30 lb in each hand", 3, 17], ["30 lb in each hand", 3, 19]],
        cues: ["Go all the way up on your toes", "Hold for one second at the top", "Lower slowly"] }),
      mv({ id: "db-curl", anim: "curl", name: "Dumbbell Curls", up: "odd", was: ["15 lb in each hand", 3, 12],
        steps: [["15 lb in each hand", 3, 13], ["15 lb in each hand", 3, 14], ["15 lb in each hand", 3, 15], ["15 lb in each hand", 4, 12], ["15 lb in each hand", 4, 13], ["15 lb in each hand", 4, 14], ["15 lb in each hand", 4, 15]],
        cues: ["Elbows stay glued to your sides", "Curl up to your shoulders", "Lower slowly, no swinging"] })
    ]},
    { id: "C", title: "Workout C", moves: [
      walk,
      mv({ id: "bw-squats", anim: "goblet", name: "Light Goblet Squats", up: "even", was: ["No weight", 4, 20],
        steps: [["One 15 lb dumbbell", 4, 15], ["One 15 lb dumbbell", 4, 16], ["One 15 lb dumbbell", 4, 17], ["One 15 lb dumbbell", 4, 18], ["One 25 lb dumbbell", 4, 14], ["One 25 lb dumbbell", 4, 15], ["One 25 lb dumbbell", 4, 16]],
        cues: ["Hold the dumbbell at your chest", "Take 3 seconds to go down", "Push up through your heels"] }),
      mv({ id: "db-sldl", anim: "sldl", name: "Dumbbell Stiff-Legged Deadlifts", up: "odd", was: ["20 lb in each hand", 3, 15],
        steps: [["25 lb in each hand", 3, 13], ["25 lb in each hand", 3, 14], ["25 lb in each hand", 3, 15], ["25 lb in each hand", 4, 12], ["25 lb in each hand", 4, 13], ["30 lb in each hand", 4, 11], ["30 lb in each hand", 4, 12]],
        cues: ["Legs almost straight, knees soft", "Push your hips back, back flat", "Stop when your hamstrings feel tight"] }),
      mv({ id: "walk-lunge", anim: "walklunge", name: "Walking Lunges", up: "even", note: "each leg", was: ["No weight", 3, 12],
        steps: [["No weight", 3, 14], ["No weight", 3, 15], ["No weight", 3, 16], ["15 lb in each hand", 3, 10], ["15 lb in each hand", 3, 11], ["15 lb in each hand", 3, 12], ["15 lb in each hand", 3, 13]],
        cues: ["Step forward and drop down", "Push up and step right into the next", "Slow and steady"] }),
      mv({ id: "kickback", anim: "kickback", name: "Standing Glute Kickbacks", up: "odd", note: "each leg · hold a chair or the wall", was: ["", 3, 15],
        steps: [["", 3, 17], ["", 3, 19], ["", 4, 15], ["", 4, 16], ["", 4, 17], ["", 4, 18], ["", 4, 20]],
        cues: ["Kick one leg straight back", "Squeeze your glute for a second", "Don't arch your lower back"] }),
      mv({ id: "squat-hold", anim: "hold", name: "Squat Hold", up: "even", sec: true, note: "hold, then rest", was: ["No weight", 3, 30],
        steps: [["No weight", 3, 35], ["No weight", 3, 40], ["No weight", 3, 45], ["No weight", 4, 35], ["No weight", 4, 40], ["No weight", 4, 45]],
        cues: ["Sit down low and stay there", "Keep breathing the whole time", "Arms out in front for balance"] })
    ]}
  ];
})();
