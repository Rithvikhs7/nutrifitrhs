import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { useSetTracking } from "@/hooks/useSetTracking";
import MuscleFigure from "@/components/anatomy/MuscleFigure";
import { MUSCLE_ID_BY_NAME } from "@/data/muscles";
import { ArrowRight, Check, Moon, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export default function TodaySession({ day, logs = [], date }) {
  const { setSets, busy } = useSetTracking({
    date,
    dayIndex: day?.day_index,
    focus: day?.focus,
    logs,
  });

  if (!day) return null;

  if (day.rest) {
    return (
      <section id="today" className="glass-card overflow-hidden p-0">
        <div className="flex flex-col items-center gap-6 p-8 sm:flex-row">
          <div className="h-40 w-28 shrink-0 opacity-90">
            <MuscleFigure view="front" primary={[]} className="h-40" />
          </div>
          <div>
            <p className="eyebrow">{day.label} · Rest</p>
            <h2 className="mt-2 page-title text-[44px]">Rest day</h2>
            <p className="mt-3 max-w-md body-copy">
              Nothing scheduled today. Walk, stretch and sleep — growth happens between sessions.
            </p>
            <Link to="/exercises" className="btn-ghost mt-5">
              Browse the library <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const doneCount = logs.filter((l) => l.done).length;
  const primaryMuscles = [
    ...new Set(day.exercises.map((e) => MUSCLE_ID_BY_NAME[e.muscle]).filter(Boolean)),
  ];

  return (
    <section id="today">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            Today · {day.label} · {doneCount} of {day.exercises.length} done
          </p>
          <h2 className="section-title mt-2 text-[34px]">{day.focus}</h2>
        </div>
        <Link to="/schedule" className="btn-royal">
          <Play className="h-4 w-4" /> Start session
        </Link>
      </div>

      <div className="mt-5 space-y-3">
        {day.exercises.map((ex, i) => {
          const log = logs.find((l) => l.exercise_id === ex.exercise_id);
          const setsDone = log?.sets_done || 0;
          const isDone = !!log?.done;
          return (
            <div
              key={`${ex.exercise_id || ex.name}-${i}`}
              className={cn(
                "glass-card flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap",
                isDone && "border-[#bfeedd] bg-[#eafaf3]/80",
              )}
            >
              {ex.exercise_id ? (
                <Link
                  to="/exercises/$exerciseId"
                  params={{ exerciseId: ex.exercise_id }}
                  className="shrink-0"
                >
                  <span className="block h-[72px] w-[72px] overflow-hidden rounded-[20px] bg-secondary">
                    {ex.poster_url ? (
                      <Image
                        src={ex.poster_url}
                        alt={ex.name}
                        fittingType="fill"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-primary">
                        <Play className="h-5 w-5" />
                      </span>
                    )}
                  </span>
                </Link>
              ) : (
                <span className="h-[72px] w-[72px] shrink-0 rounded-[20px] bg-secondary" />
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {ex.exercise_id ? (
                    <Link
                      to="/exercises/$exerciseId"
                      params={{ exerciseId: ex.exercise_id }}
                      className="truncate card-title hover:text-primary"
                    >
                      {ex.name}
                    </Link>
                  ) : (
                    <p className="truncate card-title">{ex.name}</p>
                  )}
                  {isDone ? (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success text-white">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="chip">{ex.muscle}</span>
                  <span className="chip bg-white text-ink/70">
                    {ex.sets} × {ex.reps}
                  </span>
                  <span className="text-[15px] text-muted-foreground">{ex.rest_seconds}s rest</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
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
                          "h-[22px] w-[22px] rounded-full border text-[11px] font-semibold transition",
                          filled
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-[#C9C0F5] text-transparent hover:border-primary/70",
                        )}
                      >
                        {n}
                      </button>
                    );
                  })}
                </div>
                <span className="w-[74px] shrink-0 text-right font-heading text-[16px] font-semibold text-ink/80">
                  {setsDone} / {ex.sets}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-[22px] bg-secondary/70 px-5 py-3">
        <p className="text-[15px] text-muted-foreground">
          {primaryMuscles.length
            ? `Today targets ${primaryMuscles.length} muscle group${primaryMuscles.length > 1 ? "s" : ""}.`
            : "Open the tracker for sets, rest times and notes."}
        </p>
        <Link
          to="/schedule"
          className="font-heading text-[15px] font-semibold text-primary hover:underline"
        >
          Open tracker →
        </Link>
      </div>
    </section>
  );
}