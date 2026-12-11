import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

const EMPTY = { food_name: "", quantity: "1 serving", calories: "", protein: "", carbs: "", fat: "" };

export default function AddFoodDialog({ open, onOpenChange, date, mealType, defaults }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const qc = useQueryClient();

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      defaults
        ? {
            food_name: defaults.title || "",
            quantity: "1 serving",
            calories: defaults.calories || "",
            protein: defaults.protein || "",
            carbs: defaults.carbs || "",
            fat: defaults.fat || "",
          }
        : EMPTY,
    );
  }, [open, defaults]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e) {
    e.preventDefault();
    if (!form.food_name.trim()) return setError("Give the food a name.");
    const calories = Number(form.calories);
    if (!calories || calories <= 0) return setError("Enter the calories for this portion.");

    setSaving(true);
    setError("");
    try {
      await base44.entities.MealLog.create({
        date,
        meal_type: mealType,
        food_name: form.food_name.trim(),
        quantity: form.quantity || "1 serving",
        calories,
        protein: Number(form.protein) || 0,
        carbs: Number(form.carbs) || 0,
        fat: Number(form.fat) || 0,
        from_plan: !!defaults,
      });
      await qc.invalidateQueries({ queryKey: ["meal-logs"] });
      await qc.invalidateQueries({ queryKey: ["logs-between"] });
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || "Could not save that entry.");
    }
    setSaving(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-white/10 bg-[#101018] text-foreground sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-white">Add to {mealType}</DialogTitle>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-3">
          <div>
            <Label className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">Food</Label>
            <Input
              value={form.food_name}
              onChange={(e) => set({ food_name: e.target.value })}
              placeholder="Chicken breast, rice & broccoli"
              className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">Portion</Label>
              <Input
                value={form.quantity}
                onChange={(e) => set({ quantity: e.target.value })}
                placeholder="200g"
                className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
              />
            </div>
            <div>
              <Label className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">Calories</Label>
              <Input
                type="number"
                min="0"
                value={form.calories}
                onChange={(e) => set({ calories: e.target.value })}
                placeholder="480"
                className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { key: "protein", label: "Protein g" },
              { key: "carbs", label: "Carbs g" },
              { key: "fat", label: "Fat g" },
            ].map((m) => (
              <div key={m.key}>
                <Label className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">{m.label}</Label>
                <Input
                  type="number"
                  min="0"
                  value={form[m.key]}
                  onChange={(e) => set({ [m.key]: e.target.value })}
                  placeholder="0"
                  className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
                />
              </div>
            ))}
          </div>

          {error ? <p className="text-[12px] text-accent">{error}</p> : null}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] bg-primary px-5 py-3 font-heading text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Log it
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}