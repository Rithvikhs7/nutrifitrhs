import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import AddFoodDialog from "@/components/nutrition/AddFoodDialog";
import { Plus, Trash2 } from "lucide-react";

export default function MealSection({ mealType, logs, date }) {
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const kcal = logs.reduce((a, l) => a + (Number(l.calories) || 0), 0);

  async function remove(id) {
    await base44.entities.MealLog.delete(id);
    await qc.invalidateQueries({ queryKey: ["meal-logs"] });
    await qc.invalidateQueries({ queryKey: ["logs-between"] });
  }

  return (
    <div className="glass-card overflow-hidden p-0">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-[22px] font-extrabold tracking-[-0.02em] text-ink">{mealType}</h3>
          <span className="font-heading text-[15px] font-semibold text-primary">{kcal} kcal</span>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="btn-ghost px-3.5 py-2 text-[15px]">
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      {logs.length ? (
        <div className="divide-y divide-border">
          {logs.map((l) => (
            <div key={l.id} className="group flex items-center gap-3 px-5 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-semibold text-ink">{l.food_name}</p>
                <p className="text-[14px] text-muted-foreground">
                  {l.quantity} · P {Math.round(l.protein || 0)} · C {Math.round(l.carbs || 0)} · F{" "}
                  {Math.round(l.fat || 0)}
                </p>
              </div>
              <span className="font-heading text-[16px] font-semibold text-ink">
                {Math.round(l.calories || 0)}
              </span>
              <button
                type="button"
                onClick={() => remove(l.id)}
                aria-label="Delete entry"
                className="text-muted-foreground/40 transition hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="px-5 py-5 text-[15px] text-muted-foreground">Nothing logged yet.</p>
      )}

      <AddFoodDialog open={open} onOpenChange={setOpen} date={date} mealType={mealType} />
    </div>
  );
}