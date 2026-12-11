import ExerciseCard from "@/components/exercise/ExerciseCard";
import MuscleFigure from "@/components/anatomy/MuscleFigure";

export default function ExerciseGrid({ exercises, loading, emptyLabel = "No exercises match those filters." }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[4/5] animate-pulse rounded-[28px] border border-white/70 bg-gradient-to-br from-[#e9e4ff] to-[#f6f3ff]"
          />
        ))}
      </div>
    );
  }

  if (!exercises?.length) {
    return (
      <div className="glass-card flex flex-col items-center gap-4 px-8 py-14 text-center">
        <div className="h-40 w-24 opacity-40">
          <MuscleFigure view="front" primary={["chest"]} />
        </div>
        <p className="section-title text-[24px]">Nothing here yet</p>
        <p className="max-w-sm text-[16px] text-muted-foreground">{emptyLabel}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {exercises.map((ex) => (
        <ExerciseCard key={ex.id} exercise={ex} />
      ))}
    </div>
  );
}