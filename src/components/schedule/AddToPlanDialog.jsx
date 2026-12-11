import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useActivePlan } from "@/hooks/data";
import { addExerciseToDay } from "@/lib/profile-actions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

export default function AddToPlanDialog({ open, onOpenChange, exercise }) {
  const { data: plan } = useActivePlan();
  const [busy, setBusy] = useState(null);
  const [done, setDone] = useState(false);
  const qc = useQueryClient();

  async function add(dayIndex) {
    setBusy(dayIndex);
    await addExerciseToDay(plan, dayIndex, exercise);
    await qc.invalidateQueries({ queryKey: ["plan"] });
    setBusy(null);
    setDone(true);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setDone(false);
      }}
    >
      <DialogContent className="rounded-[28px] border-white bg-white/95 text-foreground backdrop-blur-xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="section-title text-[26px]">
            {done ? "Added to your week" : `Add ${exercise?.name} to…`}
          </DialogTitle>
        </DialogHeader>

        {!plan ? (
          <p className="text-[16px] text-muted-foreground">Generate your weekly plan first.</p>
        ) : done ? (
          <p className="text-[16px] text-muted-foreground">
            It's on the schedule. Open the tracker to log your sets.
          </p>
        ) : (
          <div className="space-y-2">
            {plan.days.map((d) => (
              <button
                key={d.day_index}
                type="button"
                onClick={() => add(d.day_index)}
                disabled={busy !== null}
                className="flex w-full items-center justify-between rounded-[18px] border border-border bg-white px-4 py-3 text-left transition hover:border-primary/60"
              >
                <span>
                  <span className="block font-heading text-[16px] font-semibold text-ink">{d.label}</span>
                  <span className="text-[14px] text-muted-foreground">{d.rest ? "Rest day" : d.focus}</span>
                </span>
                {busy === d.day_index ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : null}
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}