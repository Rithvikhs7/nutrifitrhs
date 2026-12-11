import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import MuscleFigure from "@/components/anatomy/MuscleFigure";
import AddToPlanDialog from "@/components/schedule/AddToPlanDialog";
import ExerciseCard from "@/components/exercise/ExerciseCard";
import { MUSCLE_ID_BY_NAME } from "@/data/muscles";
import { useExercises } from "@/hooks/data";
import { ArrowLeft, ExternalLink, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/exercises/$exerciseId")({
  head: () => ({ meta: [{ title: "NutriFit — Exercise" }] }),
  component: ExerciseDetailPage,
});

function ExerciseDetailPage() {
  const { exerciseId } = Route.useParams();
  const [view, setView] = useState(null);
  const [addOpen, setAddOpen] = useState(false);

  const { data: exercise, isLoading } = useQuery({
    queryKey: ["exercise", exerciseId],
    queryFn: () => base44.entities.Exercise.get(exerciseId),
  });

  const { data: related = [] } = useExercises({ muscle: exercise?.primary_muscle });

  if (isLoading) {
    return (
      <div className="py-28 text-center font-heading text-[16px] font-semibold text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!exercise) {
    return (
      <div className="py-28 text-center">
        <p className="text-[17px] text-muted-foreground">That exercise isn't in the library.</p>
        <Link to="/exercises" className="btn-ghost mt-5">
          Back to the library
        </Link>
      </div>
    );
  }

  const primaryRegion = MUSCLE_ID_BY_NAME[exercise.primary_muscle] || "chest";
  const secondaryRegions = (exercise.secondary_muscles || [])
    .map((m) => MUSCLE_ID_BY_NAME[m])
    .filter(Boolean);
  const activeView = view || (primaryRegion === "back" ? "back" : "front");

  return (
    <div className="space-y-6">
      <Link
        to="/exercises"
        className="inline-flex items-center gap-2 font-heading text-[15px] font-semibold text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Exercise library
      </Link>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          {exercise.poster_url ? (
            <div className="glass-card overflow-hidden p-0">
              <div className="aspect-[16/10] w-full">
                <Image
                  src={exercise.poster_url}
                  alt={exercise.name}
                  fittingType="fill"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : null}

          <div>
            <p className="eyebrow">
              {exercise.primary_muscle} · {exercise.mechanics}
            </p>
            <h1 className="page-title mt-2">{exercise.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="chip">{exercise.equipment}</span>
              <span className="chip">{exercise.difficulty}</span>
              {exercise.secondary_muscles?.length ? (
                <span className="chip bg-white text-ink/70">
                  Also: {exercise.secondary_muscles.join(", ")}
                </span>
              ) : null}
            </div>
          </div>

          <div className="glass-card p-6">
            <p className="eyebrow">How to do it</p>
            <ol className="mt-4 space-y-3.5">
              {(exercise.instructions || []).map((step, i) => (
                <li key={i} className="flex gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-[15px] font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <span className="text-[17px] leading-relaxed text-ink/80">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {exercise.tip ? (
            <div className="rounded-[22px] border-l-[6px] border-gold bg-[#FFF1CF] p-5">
              <p className="font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-[#9a6a06]">
                Coaching cue
              </p>
              <p className="mt-2 text-[17px] leading-relaxed text-[#6b4a04]">{exercise.tip}</p>
            </div>
          ) : null}

          {exercise.source_url ? (
            <a
              href={exercise.source_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-heading text-[14px] font-semibold text-muted-foreground hover:text-primary"
            >
              Reference: {exercise.source_name} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>

        <div className="glass-card h-fit p-6 lg:sticky lg:top-8">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">Muscles worked</p>
            <div className="flex rounded-full border border-border bg-secondary p-1">
              {["front", "back"].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={cn(
                    "rounded-full px-3 py-1 font-heading text-[13px] font-semibold capitalize transition",
                    activeView === v ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-3 h-[430px] w-full max-w-[280px]">
            <MuscleFigure view={activeView} primary={[primaryRegion]} secondary={secondaryRegions} />
          </div>

          <div className="mt-4 space-y-2">
            <p className="flex items-center gap-2 text-[16px] font-semibold text-ink">
              <span className="h-3 w-3 rounded-full bg-royal ring-2 ring-gold" />
              {exercise.primary_muscle} — primary mover
            </p>
            {exercise.secondary_muscles?.length ? (
              <p className="flex items-center gap-2 text-[15px] text-muted-foreground">
                <span className="h-3 w-3 rounded-full bg-royal/40" />
                {exercise.secondary_muscles.join(", ")} — assisting
              </p>
            ) : null}
          </div>

          <button type="button" onClick={() => setAddOpen(true)} className="btn-royal mt-5 w-full">
            <Plus className="h-4 w-4" /> Add to my week
          </button>
        </div>
      </div>

      {related.filter((r) => r.id !== exercise.id).length ? (
        <div>
          <p className="eyebrow">More for {exercise.primary_muscle}</p>
          <h2 className="section-title mt-2">Same muscle, different angle</h2>
          <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {related
              .filter((r) => r.id !== exercise.id)
              .slice(0, 4)
              .map((r) => (
                <ExerciseCard key={r.id} exercise={r} />
              ))}
          </div>
        </div>
      ) : null}

      <AddToPlanDialog open={addOpen} onOpenChange={setAddOpen} exercise={exercise} />
    </div>
  );
}