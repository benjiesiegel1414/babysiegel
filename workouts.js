/* Mama's Workout programs. She rotates through them in order (A, B, C, then back to A).
   type "check" = one tap when done; type "sets" = one bubble per set.
   MAMA_START = first day the monthly calendar counts (days before it stay blank). */
window.MAMA_START = "2026-12-21";
window.MAMA_WORKOUTS = [
  {
    id: "A",
    title: "Workout A",
    moves: [
      { id: "treadmill", emoji: "🚶‍♀️", name: "Light Treadmill Walk", detail: "Warm-up, easy pace", type: "check" },
      { id: "sl-rows", emoji: "🏋️‍♀️", name: "Stiff-Legged Barbell Rows", detail: "10 lb on each side", type: "sets", sets: 4, reps: 12 },
      { id: "bw-squats", emoji: "🦵", name: "Bodyweight Squats", detail: "No weight", type: "sets", sets: 5, reps: 15 },
      { id: "goblet", emoji: "🏆", name: "Goblet Squats", detail: "30 lb dumbbell", type: "sets", sets: 3, reps: 12 },
      { id: "lunges", emoji: "💪", name: "Standing In-Place Lunges", detail: "15 lb in each hand", type: "sets", sets: 3, reps: 12 }
    ]
  },
  {
    id: "B",
    title: "Workout B",
    moves: [
      { id: "treadmill", emoji: "🚶‍♀️", name: "Light Treadmill Walk", detail: "Warm-up, easy pace", type: "check" },
      { id: "db-deadlift", emoji: "🏋️‍♀️", name: "Dumbbell Deadlifts", detail: "25 lb in each hand", type: "sets", sets: 4, reps: 12 },
      { id: "sumo", emoji: "🦵", name: "Sumo Squats", detail: "One 40 lb dumbbell", type: "sets", sets: 4, reps: 12 },
      { id: "rev-lunge", emoji: "🏃‍♀️", name: "Reverse Lunges", detail: "15 lb in each hand, 10 each leg", type: "sets", sets: 3, reps: 10 },
      { id: "calf", emoji: "🦶", name: "Standing Calf Raises", detail: "20 lb in each hand", type: "sets", sets: 3, reps: 15 },
      { id: "db-curl", emoji: "💪", name: "Dumbbell Curls", detail: "15 lb in each hand", type: "sets", sets: 3, reps: 12 }
    ]
  },
  {
    id: "C",
    title: "Workout C",
    moves: [
      { id: "treadmill", emoji: "🚶‍♀️", name: "Light Treadmill Walk", detail: "Warm-up, easy pace", type: "check" },
      { id: "bw-squats", emoji: "🦵", name: "Bodyweight Squats", detail: "No weight", type: "sets", sets: 4, reps: 20 },
      { id: "db-sldl", emoji: "🏋️‍♀️", name: "Dumbbell Stiff-Legged Deadlifts", detail: "20 lb in each hand", type: "sets", sets: 3, reps: 15 },
      { id: "walk-lunge", emoji: "🏃‍♀️", name: "Bodyweight Walking Lunges", detail: "No weight, 12 each leg", type: "sets", sets: 3, reps: 12 },
      { id: "kickback", emoji: "🍑", name: "Standing Glute Kickbacks", detail: "Hold a chair or the wall, 15 each leg", type: "sets", sets: 3, reps: 15 },
      { id: "squat-hold", emoji: "⏱️", name: "Squat Hold", detail: "Hold 30 seconds each", type: "sets", sets: 3, reps: "30s" }
    ]
  }
];
