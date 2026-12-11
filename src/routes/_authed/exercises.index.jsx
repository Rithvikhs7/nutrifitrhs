import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageHeader from "@/components/PageHeader";
import ExerciseGrid from "@/components/exercise/ExerciseGrid";
import { useExercises } from "@/hooks/data";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

const MUSCLES = ["Chest", "Back", "Shoulders", "Biceps", "Triceps", "Forearms", "Abs", "Glutes", "Quads", "Hamstrings", "Calves"];
const EQUIPMENT = ["Barbell", "Dumbbell", "Cable", "Machine", "Bodyweight", "Kettlebell", "Band"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const Route = createFileRoute("/_authed/exercises/")({
  head: () => ({ meta: [{ title: "NutriFit — Exercise library" }] }),
  component: LibraryPage,
});

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full px-4 py-2.5 font-heading text-[15px] font-semibold transition",
        active
          ? "bg-primary text-primary-foreground shadow-[0_10px_22px_-12px_rgba(59,43,184,0.8)]"
          : "bg-secondary text-primary hover:bg-[#ded7ff]",
      )}
    >
      {children}
    </button>
  );
}

function LibraryPage() {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [muscle, setMuscle] = useState("");
  const [equipment, setEquipment] = useState("");
  const [difficulty, setDifficulty] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: exercises = [], isLoading } = useExercises({
    search: debounced,
    muscle,
    equipment,
    difficulty,
  });

  return (
    <div>
      <PageHeader
        eyebrow="Discovery"
        title="The exercise library"
        description="Every movement is tagged by the muscle it actually trains, with instructions and a reference source. Filter down, then open one to see the fibres it hits."
      >
        <span className="chip bg-white text-[15px]">{exercises.length} movements</span>
      </PageHeader>

      <div className="relative max-w-2xl">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-royal" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search movements — bench, squat, curl…"
          className="h-16 rounded-[20px] border-white bg-white/85 pl-12 text-[17px] text-ink shadow-[0_16px_40px_-28px_rgba(58,36,160,0.5)] placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-royal/40"
        />
      </div>

      <div className="mt-5 space-y-2.5">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <Chip active={!muscle} onClick={() => setMuscle("")}>All muscles</Chip>
          {MUSCLES.map((m) => (
            <Chip key={m} active={muscle === m} onClick={() => setMuscle(muscle === m ? "" : m)}>
              {m}
            </Chip>
          ))}
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <Chip active={!equipment} onClick={() => setEquipment("")}>Any equipment</Chip>
          {EQUIPMENT.map((e) => (
            <Chip key={e} active={equipment === e} onClick={() => setEquipment(equipment === e ? "" : e)}>
              {e}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-border" />
          {LEVELS.map((l) => (
            <Chip key={l} active={difficulty === l} onClick={() => setDifficulty(difficulty === l ? "" : l)}>
              {l}
            </Chip>
          ))}
        </div>
      </div>

      <div className="mt-7">
        <ExerciseGrid exercises={exercises} loading={isLoading} />
      </div>
    </div>
  );
}