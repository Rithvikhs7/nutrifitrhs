import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { MUSCLE_BY_ID, QUERY_MUSCLE_BY_ID } from "@/data/muscles";
import { useExercises } from "@/hooks/data";
import { explainMuscle } from "@/lib/server-fns";
import { Loader2, Sparkles } from "lucide-react";

export default function MusclePanel({ muscleId, goal }) {
  const muscle = MUSCLE_BY_ID[muscleId];
  const { data: exercises = [], isLoading } = useExercises({ muscle: QUERY_MUSCLE_BY_ID[muscleId] });
  const [insight, setInsight] = useState("");

  const ask = useMutation({
    mutationFn: () =>
      explainMuscle({
        data: {
          muscle: muscle.name,
          goal: goal || "build_muscle",
          trained: exercises.slice(0, 6).map((e) => e.name),
        },
      }),
    onSuccess: (res) => setInsight(res?.text || ""),
  });

  if (!muscle) return null;

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">{muscle.view === "front" ? "Anterior" : "Posterior"} · Anatomy</p>
        <h2 className="mt-2 page-title text-[44px]">{muscle.name}</h2>
        <p className="mt-2 text-[15px] italic text-muted-foreground">{muscle.latin}</p>
        <p className="mt-4 body-copy">{muscle.summary}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {muscle.actions.map((a) => (
          <span key={a} className="chip">
            {a}
          </span>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-[20px] border border-border bg-white/70 p-4">
          <p className="font-heading text-[12px] font-bold uppercase tracking-[0.12em] text-royal">
            Why it matters
          </p>
          <p className="mt-2 text-[16px] leading-relaxed text-ink/80">{muscle.why}</p>
        </div>
        <div className="rounded-[20px] border border-border bg-white/70 p-4">
          <p className="font-heading text-[12px] font-bold uppercase tracking-[0.12em] text-royal">
            Coaching cue
          </p>
          <p className="mt-2 text-[16px] leading-relaxed text-ink/80">{muscle.cue}</p>
        </div>
      </div>

      <div className="rounded-[22px] border border-[#e2dbff] bg-secondary/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-primary">
            Ask the coach
          </p>
          <button
            type="button"
            onClick={() => ask.mutate()}
            disabled={ask.isPending}
            className="btn-royal px-4 py-2 text-[15px] disabled:opacity-60"
          >
            {ask.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {ask.isPending ? "Thinking" : "Explain for me"}
          </button>
        </div>
        {ask.isError ? (
          <p className="mt-3 text-[15px] text-destructive">
            The coach is unavailable right now. Try again.
          </p>
        ) : null}
        {insight ? (
          <div className="mt-3 space-y-2.5 text-[16px] leading-relaxed text-ink/80">
            {insight
              .split("\n")
              .filter(Boolean)
              .map((p, i) => (
                <p key={i}>{p}</p>
              ))}
          </div>
        ) : (
          !ask.isPending && (
            <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
              Get a personalised read on this muscle for your goal, using the lifts you already train.
            </p>
          )
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <p className="font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            Exercises that train it
          </p>
          <span className="text-[14px] text-muted-foreground">{exercises.length} movements</span>
        </div>
        <div className="mt-2 divide-y divide-border">
          {isLoading ? (
            <p className="py-4 text-[15px] text-muted-foreground">Loading the library…</p>
          ) : exercises.length ? (
            exercises.slice(0, 8).map((ex) => (
              <Link
                key={ex.id}
                to="/exercises/$exerciseId"
                params={{ exerciseId: ex.id }}
                className="group flex items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-heading text-[17px] font-semibold text-ink group-hover:text-primary">
                    {ex.name}
                  </p>
                  <p className="text-[14px] text-muted-foreground">
                    {ex.equipment} · {ex.mechanics}
                  </p>
                </div>
                <span className="chip">{ex.difficulty}</span>
              </Link>
            ))
          ) : (
            <p className="py-4 text-[15px] text-muted-foreground">
              No exercises tagged for this group yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}