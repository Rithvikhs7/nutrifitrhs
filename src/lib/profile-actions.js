import { base44 } from "@/api/base44Client";
import { buildWeeklyPlan, computeTargets } from "@/lib/plan-engine";

export async function saveProfile(profileId, form) {
  const targets = computeTargets(form);
  const payload = { ...form, ...targets, onboarded: true };
  const record = profileId
    ? await base44.entities.Profile.update(profileId, payload)
    : await base44.entities.Profile.create(payload);
  return { record, targets };
}

export async function loadExercises() {
  const res = await base44.entities.Exercise.list({ sort: "name", limit: 200 });
  return Array.isArray(res) ? res : res.items || [];
}

export async function regeneratePlan(profile) {
  const exercises = await loadExercises();
  const plan = buildWeeklyPlan({ profile, exercises });
  await base44.entities.WorkoutPlan.updateMany({ active: true }, { $set: { active: false } });
  return base44.entities.WorkoutPlan.create(plan);
}

export async function addExerciseToDay(plan, dayIndex, exercise) {
  const days = (plan.days || []).map((d, i) => {
    if (i !== dayIndex) return d;
    return {
      ...d,
      rest: false,
      focus: d.rest ? exercise.primary_muscle : d.focus,
      exercises: [
        ...(d.exercises || []),
        {
          exercise_id: exercise.id,
          name: exercise.name,
          muscle: exercise.primary_muscle,
          sets: 3,
          reps: "10",
          rest_seconds: 90,
          poster_url: exercise.poster_url,
        },
      ],
    };
  });
  return base44.entities.WorkoutPlan.update(plan.id, { days });
}

export async function removeExerciseFromDay(plan, dayIndex, exerciseIndex) {
  const days = (plan.days || []).map((d, i) => {
    if (i !== dayIndex) return d;
    return { ...d, exercises: (d.exercises || []).filter((_, idx) => idx !== exerciseIndex) };
  });
  return base44.entities.WorkoutPlan.update(plan.id, { days });
}