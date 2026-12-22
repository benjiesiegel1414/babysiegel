/* Mama's Workout programs. To add a day, copy a block and bump "day".
   type "check" = one tap when done; type "sets" = one bubble per set. */
window.MAMA_WORKOUTS = [
  {
    day: 1,
    title: "Day 1",
    moves: [
      { id: "treadmill", emoji: "🚶‍♀️", name: "Light Treadmill Walk", detail: "Warm-up, easy pace", type: "check" },
      { id: "sl-rows", emoji: "🏋️‍♀️", name: "Stiff-Legged Barbell Rows", detail: "10 lb on each side", type: "sets", sets: 4, reps: 12 },
      { id: "bw-squats", emoji: "🦵", name: "Bodyweight Squats", detail: "No weight", type: "sets", sets: 5, reps: 15 },
      { id: "goblet", emoji: "🏆", name: "Goblet Squats", detail: "30 lb dumbbell", type: "sets", sets: 3, reps: 12 },
      { id: "lunges", emoji: "💪", name: "Standing In-Place Lunges", detail: "15 lb in each hand", type: "sets", sets: 3, reps: 12 }
    ]
  }
];
