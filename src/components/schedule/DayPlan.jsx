import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { removeExerciseFromDay } from "@/lib/profile-actions";
import AddExerciseDialog from "@/components/schedule/AddExerciseDialog";
import { useSetTracking } from "@/hooks/useSetTracking";
import { Check, Plus, Timer, Trash2 } from "lucide-react";
import { prettyDate } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

export default function DayPlan({ plan, day, date, logs = [] }) {
  const [adding, setAdding] = useState(false);
  const qc = useQueryClient();
  const { setSets, toggleDone, busy } = useSetTracking({
    date,
    dayIndex: day?.day_index,
    focus: day?.focus,
    logs,
  });

  async function remove(exerciseIndex) {
    await removeExerciseFromDay(plan, day.day_index, exerciseIndex);
    qc.invalidateQueries({ queryKey: ["plan"] });
    qc.invalidateQueries({ queryKey: ["workout-logs"] });
    qc.invalidateQueries({ queryKey: ["logs-between"] });
  }

  return (
    <div className="glass-card overflow-hidden p-0">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border p-6">
        <div>
          <p className="eyebrow">
            {day.label} · {prettyDate(date)}
          </p>
          <h2 className="section-title mt-2 text-[30px]">{day.focus}</h2>
        </div>
        <button type="button" onClick={() => setAdding(true)} className="btn-ghost">
          <Plus className="h-4 w-4" /> Add exercise
        </button>
      </div>

      {day.rest ? (
        <div className="p-10 text-center">
          <p className="section-title text-[26px]">Rest day</p>
          <p className="mx-auto mt-2 max-w-sm text-[16px] text-muted-foreground">
            Recovery is programmed. Add an exercise if you want to train anyway.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {day.exercises.map((ex, i) => {
            const log = logs.find((l) => l.exercise_id === ex.exercise_id);
            const setsDone = log?.sets_done || 0;
            return (
              <div
                key={`${ex.exercise_id || ex.name}-${i}`}
                className={cn(
                  "flex flex-wrap items-center gap-4 p-5 transition sm:flex-nowrap",
                  log?.done && "bg-[#eafaf3]",
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleDone(ex)}
                  aria-label={log?.done ? "Mark incomplete" : "Mark complete"}
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition",
                    log?.done
                      ? "border-success bg-success text-white"
                      : "border-[#C9C0F5] text-transparent hover:border-primary",
                  )}
                >
                  <Check className="h-4 w-4" />
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "font-heading text-[19px] font-semibold",
                      log?.done ? "text-muted-foreground line-through" : "text-ink",
                    )}
                  >
                    {ex.name}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-[15px] text-muted-foreground">
                    <span>{ex.muscle}</span>
                    <span>·</span>
                    <span>
                      {ex.sets} × {ex.reps}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Timer className="h-3.5 w-3.5" /> {ex.rest_seconds}s
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: ex.sets }).map((_, s) => {
                    const n = s + 1;
                    const filled = setsDone >= n;
                    return (
                      <button
                        key={n}
                        type="button"
                        disabled={busy === ex.exercise_id}
                        onClick={() => setSets(ex, filled && setsDone === n ? n - 1 : n)}
                        aria-label={`Set ${n}`}
                        className={cn(
                          "h-8 w-8 rounded-full border-2 font-heading text-[13px] font-bold transition",
                          filled
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-[#C9C0F5] text-muted-foreground hover:border-primary hover:text-primary",
                        )}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => remove(i)}
                  aria-label="Remove exercise"
                  className="text-muted-foreground/50 transition hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
          {!day.exercises.length ? (
            <p className="p-10 text-center text-[16px] text-muted-foreground">
              Nothing programmed. Add exercises from the library.
            </p>
          ) : null}
        </div>
      )}

      <AddExerciseDialog open={adding} onOpenChange={setAdding} plan={plan} dayIndex={day.day_index} />
    </div>
  );
}