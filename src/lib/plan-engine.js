// Deterministic training + nutrition engine. Body type, goal and activity level
// drive every number, so the plan is reproducible and instant.

export const GOALS = {
  build_muscle: { label: "Build muscle", delta: 350, proteinPerKg: 2.0, fatPct: 0.25 },
  lose_fat: { label: "Lose fat", delta: -450, proteinPerKg: 2.2, fatPct: 0.25 },
  recomp: { label: "Recomp", delta: 0, proteinPerKg: 2.1, fatPct: 0.27 },
  maintain: { label: "Maintain", delta: 0, proteinPerKg: 1.8, fatPct: 0.28 },
};

export const ACTIVITY = {
  sedentary: { label: "Sedentary — desk job, little movement", factor: 1.2 },
  light: { label: "Light — 1-2 sessions a week", factor: 1.375 },
  moderate: { label: "Moderate — 3-4 sessions a week", factor: 1.55 },
  high: { label: "High — 5-6 sessions a week", factor: 1.725 },
  athlete: { label: "Athlete — daily training or physical job", factor: 1.9 },
};

export const BODY_TYPES = {
  ectomorph: {
    label: "Ectomorph",
    blurb: "Lean and fast-metabolism. Gains come from volume, heavy compounds and a calorie surplus.",
  },
  mesomorph: {
    label: "Mesomorph",
    blurb: "Naturally muscular and responsive. Responds well to a classic push / pull / legs split.",
  },
  endomorph: {
    label: "Endomorph",
    blurb: "Solid and strength-prone. Higher density work and tighter conditioning keep the ratio in check.",
  },
};

export const EQUIPMENT_OPTIONS = {
  full_gym: { label: "Full gym", allowed: ["Barbell", "Dumbbell", "Cable", "Machine", "Bodyweight", "Kettlebell", "Band"] },
  dumbbells: { label: "Dumbbells at home", allowed: ["Dumbbell", "Bodyweight", "Band", "Kettlebell"] },
  bodyweight: { label: "Bodyweight only", allowed: ["Bodyweight", "Band"] },
};

export const DAY_LABELS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function computeTargets(p = {}) {
  const weight = Number(p.weight_kg) || 75;
  const height = Number(p.height_cm) || 175;
  const age = Number(p.age) || 30;
  const sex = p.sex === "female" ? "female" : "male";
  const activity = ACTIVITY[p.activity_level] || ACTIVITY.moderate;
  const goal = GOALS[p.goal] || GOALS.build_muscle;

  const bmr =
    sex === "female"
      ? 10 * weight + 6.25 * height - 5 * age - 161
      : 10 * weight + 6.25 * height - 5 * age + 5;

  const calories = Math.round((bmr * activity.factor + goal.delta) / 10) * 10;
  const protein = Math.round(weight * goal.proteinPerKg);
  const fat = Math.round((calories * goal.fatPct) / 9);
  const carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));

  return {
    calorie_target: calories,
    protein_target: protein,
    carb_target: carbs,
    fat_target: fat,
  };
}

const FOCUS = {
  Push: ["Chest", "Shoulders", "Triceps"],
  Pull: ["Back", "Biceps", "Forearms"],
  Legs: ["Quads", "Hamstrings", "Glutes", "Calves"],
  Upper: ["Chest", "Back", "Shoulders", "Biceps", "Triceps"],
  Lower: ["Quads", "Hamstrings", "Glutes", "Calves"],
  "Full body": ["Chest", "Back", "Quads", "Abs"],
  "Core & carry": ["Abs", "Forearms", "Calves"],
};

const SPLITS = {
  2: ["Full body", "Full body"],
  3: ["Push", "Pull", "Legs"],
  4: ["Upper", "Lower", "Push", "Pull"],
  5: ["Push", "Pull", "Legs", "Upper", "Lower"],
  6: ["Push", "Pull", "Legs", "Push", "Pull", "Legs"],
  7: ["Push", "Pull", "Legs", "Upper", "Lower", "Core & carry", "Full body"],
};

const SET_SCHEME = {
  build_muscle: { compound: { sets: 4, reps: "6-8", rest: 150 }, isolation: { sets: 3, reps: "10-12", rest: 75 } },
  lose_fat: { compound: { sets: 3, reps: "10-12", rest: 90 }, isolation: { sets: 3, reps: "15-20", rest: 45 } },
  recomp: { compound: { sets: 4, reps: "8-10", rest: 120 }, isolation: { sets: 3, reps: "12-15", rest: 60 } },
  maintain: { compound: { sets: 3, reps: "8-10", rest: 120 }, isolation: { sets: 3, reps: "12", rest: 60 } },
};

function pickExercises(groups, pool, goal, bodyType, limit) {
  const scheme = SET_SCHEME[goal] || SET_SCHEME.build_muscle;
  const chosen = [];
  groups.forEach((group, gi) => {
    const forGroup = pool.filter((e) => e.primary_muscle === group);
    const wanted = gi === 0 ? 2 : 1;
    forGroup.slice(0, wanted).forEach((ex) => {
      if (chosen.length >= limit) return;
      if (chosen.some((c) => c.exercise_id === ex.id)) return;
      const s = ex.mechanics === "Isolation" ? scheme.isolation : scheme.compound;
      const bonus = bodyType === "ectomorph" && ex.mechanics === "Compound" ? 1 : 0;
      chosen.push({
        exercise_id: ex.id,
        name: ex.name,
        muscle: ex.primary_muscle,
        sets: s.sets + bonus,
        reps: s.reps,
        rest_seconds: s.rest,
        poster_url: ex.poster_url,
      });
    });
  });
  return chosen;
}

/**
 * Builds the full week. Training days are laid onto Mon→Sun in order; the rest
 * days fill the remainder, so a 3-day week trains Mon/Wed/Fri-ish rather than
 * three days back to back.
 */
export function buildWeeklyPlan({ profile = {}, exercises = [] }) {
  const goal = GOALS[profile.goal] ? profile.goal : "build_muscle";
  const bodyType = profile.body_type || "mesomorph";
  const requested = Math.min(7, Math.max(2, Number(profile.training_days) || 4));
  const split = SPLITS[requested] || SPLITS[4];

  const allowed = (EQUIPMENT_OPTIONS[profile.equipment] || EQUIPMENT_OPTIONS.full_gym).allowed;
  const pool = exercises.filter((e) => allowed.includes(e.equipment));
  const usable = pool.length >= 6 ? pool : exercises;

  const SLOTS = {
    2: [0, 3],
    3: [0, 2, 4],
    4: [0, 1, 3, 4],
    5: [0, 1, 2, 4, 5],
    6: [0, 1, 2, 3, 4, 5],
    7: [0, 1, 2, 3, 4, 5, 6],
  };
  const trainingSlots = SLOTS[requested] || SLOTS[4];
  const limit = bodyType === "endomorph" ? 5 : 6;

  const days = DAY_LABELS.map((label, i) => {
    const slot = trainingSlots.indexOf(i);
    if (slot === -1) {
      return { day_index: i, label, focus: "Rest & recover", rest: true, exercises: [] };
    }
    const focus = split[slot % split.length];
    return {
      day_index: i,
      label,
      focus,
      rest: false,
      exercises: pickExercises(FOCUS[focus] || FOCUS["Full body"], usable, goal, bodyType, limit),
    };
  });

  return {
    title: `${BODY_TYPES[bodyType]?.label || "Custom"} · ${requested}-day ${split[0] === "Push" ? "PPL" : "split"}`,
    goal,
    body_type: bodyType,
    split: split.join(" / "),
    note:
      bodyType === "ectomorph"
        ? "Extra volume on the compounds. Keep rest long and eat in a surplus."
        : bodyType === "endomorph"
          ? "Slightly lower volume, tighter rest windows. Conditioning on rest days."
          : "Balanced volume across the week. Progress the load weekly.",
    active: true,
    days,
  };
}