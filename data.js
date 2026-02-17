// PPL Program Definition & localStorage helpers

const PPL_PROGRAM = [
  {
    session: "Push A",
    muscles: "Chest / Shoulders / Triceps",
    exercises: [
      { name: "Barbell Bench Press", sets: 4, reps: "6-8", notes: "Primary chest movement" },
      { name: "Overhead Press", sets: 3, reps: "8-10", notes: "Standing or seated" },
      { name: "Incline Dumbbell Press", sets: 3, reps: "10-12", notes: "30-degree incline" },
      { name: "Lateral Raises", sets: 3, reps: "12-15", notes: "Control the negative" },
      { name: "Tricep Dips", sets: 3, reps: "8-12", notes: "Lean forward for chest" },
      { name: "Overhead Tricep Ext.", sets: 3, reps: "12-15", notes: "Cable or dumbbell" }
    ]
  },
  {
    session: "Pull A",
    muscles: "Back / Biceps / Rear Delts",
    exercises: [
      { name: "Barbell Rows", sets: 4, reps: "6-8", notes: "Overhand grip" },
      { name: "Pull-Ups", sets: 3, reps: "6-10", notes: "Add weight if needed" },
      { name: "Seated Cable Row", sets: 3, reps: "10-12", notes: "Squeeze at contraction" },
      { name: "Face Pulls", sets: 3, reps: "15-20", notes: "Rear delts & rotators" },
      { name: "Barbell Curls", sets: 3, reps: "8-10", notes: "Strict form" },
      { name: "Hammer Curls", sets: 3, reps: "10-12", notes: "Brachialis focus" }
    ]
  },
  {
    session: "Legs A",
    muscles: "Quads / Hamstrings / Glutes / Calves",
    exercises: [
      { name: "Barbell Back Squat", sets: 4, reps: "6-8", notes: "Primary quad movement" },
      { name: "Romanian Deadlift", sets: 3, reps: "8-10", notes: "Hamstring & glute focus" },
      { name: "Leg Press", sets: 3, reps: "10-12", notes: "Foot position varies" },
      { name: "Walking Lunges", sets: 3, reps: "10-12/leg", notes: "Controlled steps" },
      { name: "Leg Curl", sets: 3, reps: "10-12", notes: "Machine" },
      { name: "Standing Calf Raises", sets: 4, reps: "12-15", notes: "Full ROM, pause at top" }
    ]
  },
  {
    session: "Push B",
    muscles: "Chest / Shoulders / Triceps",
    exercises: [
      { name: "Dumbbell Bench Press", sets: 4, reps: "8-10", notes: "Full stretch at bottom" },
      { name: "Arnold Press", sets: 3, reps: "10-12", notes: "Rotation through press" },
      { name: "Cable Flyes", sets: 3, reps: "12-15", notes: "Squeeze at peak" },
      { name: "Lateral Raises", sets: 3, reps: "12-15", notes: "Cable or dumbbell" },
      { name: "Close-Grip Bench Press", sets: 3, reps: "8-10", notes: "Tricep emphasis" },
      { name: "Tricep Pushdowns", sets: 3, reps: "12-15", notes: "Rope or bar attachment" }
    ]
  },
  {
    session: "Pull B",
    muscles: "Back / Biceps / Rear Delts",
    exercises: [
      { name: "Deadlift", sets: 4, reps: "5-6", notes: "Conventional or sumo" },
      { name: "Lat Pulldown", sets: 3, reps: "10-12", notes: "Wide grip" },
      { name: "Dumbbell Row", sets: 3, reps: "8-10/arm", notes: "One arm at a time" },
      { name: "Reverse Pec Deck", sets: 3, reps: "12-15", notes: "Rear delts" },
      { name: "Incline Dumbbell Curl", sets: 3, reps: "10-12", notes: "Long head stretch" },
      { name: "Cable Curls", sets: 3, reps: "12-15", notes: "Constant tension" }
    ]
  },
  {
    session: "Legs B",
    muscles: "Quads / Hamstrings / Glutes / Calves",
    exercises: [
      { name: "Front Squat", sets: 4, reps: "6-8", notes: "Upright torso, quad focus" },
      { name: "Stiff-Leg Deadlift", sets: 3, reps: "8-10", notes: "Hamstring stretch" },
      { name: "Bulgarian Split Squat", sets: 3, reps: "10-12/leg", notes: "Stability + unilateral" },
      { name: "Leg Extension", sets: 3, reps: "12-15", notes: "Quad isolation" },
      { name: "Glute Ham Raise", sets: 3, reps: "8-12", notes: "Or Nordic curl" },
      { name: "Seated Calf Raises", sets: 4, reps: "15-20", notes: "Soleus emphasis" }
    ]
  }
];

const SESSION_NAMES = PPL_PROGRAM.map(p => p.session);

// Get all unique exercise names across the program
function getAllExerciseNames() {
  const names = new Set();
  PPL_PROGRAM.forEach(day => day.exercises.forEach(ex => names.add(ex.name)));
  return [...names].sort();
}

// localStorage helpers
const STORAGE_KEY = "ppl_tracker";

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch (e) { /* fall through */ }
  }
  return { user: { name: "" }, cycleDay: 0, workouts: [], buddies: {} };
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function saveWorkout(session, exercises) {
  const data = loadData();
  const workout = {
    id: generateId(),
    date: getTodayStr(),
    session: session,
    exercises: exercises
  };
  data.workouts.push(workout);
  // Advance cycle day
  data.cycleDay = (data.cycleDay + 1) % 6;
  saveData(data);
  return workout;
}

function getWorkouts() {
  return loadData().workouts;
}

function deleteWorkout(id) {
  const data = loadData();
  data.workouts = data.workouts.filter(w => w.id !== id);
  saveData(data);
}

function getExerciseHistory(exerciseName) {
  const workouts = getWorkouts();
  const history = [];
  workouts.forEach(w => {
    w.exercises.forEach(ex => {
      if (ex.name === exerciseName) {
        const maxWeight = Math.max(...ex.sets.map(s => s.weight || 0));
        const totalVolume = ex.sets.reduce((sum, s) => sum + (s.reps || 0) * (s.weight || 0), 0);
        history.push({ date: w.date, maxWeight, totalVolume, sets: ex.sets });
      }
    });
  });
  return history.sort((a, b) => a.date.localeCompare(b.date));
}

function getBuddyExerciseHistory(buddyName, exerciseName) {
  const data = loadData();
  const buddy = data.buddies[buddyName];
  if (!buddy) return [];
  const history = [];
  buddy.workouts.forEach(w => {
    w.exercises.forEach(ex => {
      if (ex.name === exerciseName) {
        const maxWeight = Math.max(...ex.sets.map(s => s.weight || 0));
        history.push({ date: w.date, maxWeight });
      }
    });
  });
  return history.sort((a, b) => a.date.localeCompare(b.date));
}

// Get the last logged weight for a specific exercise
function getLastWeight(exerciseName) {
  const workouts = getWorkouts();
  for (let i = workouts.length - 1; i >= 0; i--) {
    const ex = workouts[i].exercises.find(e => e.name === exerciseName);
    if (ex && ex.sets.length > 0) {
      const lastWeight = ex.sets[0].weight;
      if (lastWeight > 0) return lastWeight;
    }
  }
  return 0;
}
