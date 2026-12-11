import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useExercises } from "@/hooks/data";
import { addExerciseToDay } from "@/lib/profile-actions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Loader2, Search } from "lucide-react";

export default function AddExerciseDialog({ open, onOpenChange, plan, dayIndex }) {
  const [search, setSearch] = useState("");
  const { data: exercises = [], isLoading } = useExercises({ search });
  const [busy, setBusy] = useState(null);
  const qc = useQueryClient();

  async function add(exercise) {
    setBusy(exercise.id);
    await addExerciseToDay(plan, dayIndex, exercise);
    await qc.invalidateQueries({ queryKey: ["plan"] });
    setBusy(null);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[82vh] overflow-hidden rounded-[28px] border-white bg-white/95 text-foreground backdrop-blur-xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="section-title text-[28px]">Add to the session</DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-royal" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search the library"
            className="h-14 rounded-[18px] border-border bg-white pl-11 text-[17px] text-ink placeholder:text-muted-foreground"
          />
        </div>

        <div className="max-h-[46vh] divide-y divide-border overflow-y-auto pr-1">
          {isLoading ? (
            <p className="py-6 text-center text-[15px] text-muted-foreground">Loading…</p>
          ) : exercises.length ? (
            exercises.map((ex) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => add(ex)}
                disabled={busy === ex.id}
                className="flex w-full items-center justify-between gap-3 py-3 text-left transition hover:bg-secondary/60"
              >
                <span>
                  <span className="block font-heading text-[17px] font-semibold text-ink">{ex.name}</span>
                  <span className="text-[14px] text-muted-foreground">
                    {ex.primary_muscle} · {ex.equipment}
                  </span>
                </span>
                {busy === ex.id ? (
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                ) : (
                  <span className="chip">Add</span>
                )}
              </button>
            ))
          ) : (
            <p className="py-6 text-center text-[15px] text-muted-foreground">No exercises found.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}