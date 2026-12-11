export const MEAL_TYPES = ["Breakfast", "Lunch", "Dinner", "Snack"];

const EMPTY = { calories: 0, protein: 0, carbs: 0, fat: 0 };

export function sumMacros(logs = []) {
  return logs.reduce(
    (acc, l) => ({
      calories: acc.calories + (Number(l.calories) || 0),
      protein: acc.protein + (Number(l.protein) || 0),
      carbs: acc.carbs + (Number(l.carbs) || 0),
      fat: acc.fat + (Number(l.fat) || 0),
    }),
    { ...EMPTY },
  );
}

export function isoDate(d = new Date()) {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function addDays(iso, n) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

/** Monday-first index (0 = Monday … 6 = Sunday). */
export function dayIndex(iso = isoDate()) {
  const d = new Date(`${iso}T12:00:00`);
  return (d.getDay() + 6) % 7;
}

export function weekStart(iso = isoDate()) {
  return addDays(iso, -dayIndex(iso));
}

export function weekDates(startIso) {
  return Array.from({ length: 7 }, (_, i) => addDays(startIso, i));
}

export function formatDay(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatShort(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function prettyDate(iso) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}