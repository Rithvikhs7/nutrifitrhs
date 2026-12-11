import { Loader2, Plus } from "lucide-react";

export default function MealDay({ day, onLog, logging }) {
  const total = (day.meals || []).reduce((a, m) => a + (Number(m.calories) || 0), 0);

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/35">
          {day.meals?.length || 0} meals · {total} kcal
        </p>
        <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-primary/70">{day.label}</p>
      </div>

      <div className="divide-y divide-white/[0.06] rounded-[3px] border border-white/[0.07] bg-card/50">
        {(day.meals || []).map((meal, i) => (
          <div key={`${meal.meal_type}-${i}`} className="flex flex-wrap items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-heading text-[10px] uppercase tracking-[0.18em] text-white/35">{meal.meal_type}</p>
              <p className="mt-0.5 text-[13px] text-white/85">{meal.title}</p>
              {meal.items?.length ? (
                <p className="mt-1 text-[11px] leading-relaxed text-white/35">{meal.items.join(" · ")}</p>
              ) : null}
              <p className="mt-1.5 font-heading text-[10px] uppercase tracking-[0.14em] text-white/30">
                {Math.round(meal.calories || 0)} kcal · P {Math.round(meal.protein || 0)} · C{" "}
                {Math.round(meal.carbs || 0)} · F {Math.round(meal.fat || 0)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLog(meal)}
              disabled={logging}
              className="inline-flex shrink-0 items-center gap-1 rounded-[2px] border border-white/12 px-2.5 py-1.5 font-heading text-[10px] uppercase tracking-[0.14em] text-white/50 transition hover:border-primary/50 hover:text-primary disabled:opacity-50"
            >
              {logging ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />} Log
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}