import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/PageHeader";
import MealDay from "@/components/meal-plan/MealDay";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { useActiveMealPlan, useProfile } from "@/hooks/data";
import { generateMealPlan } from "@/lib/server-fns";
import { dayIndex, isoDate } from "@/lib/nutrition";
import { Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/_authed/meal-plan")({
  head: () => ({ meta: [{ title: "NutriFit — Meal plan" }] }),
  component: MealPlanPage,
});

function MealPlanPage() {
  const { data: profile } = useProfile();
  const { data: plan, isLoading } = useActiveMealPlan();
  const [preference, setPreference] = useState("");
  const [logging, setLogging] = useState(false);
  const qc = useQueryClient();
  const todayIndex = dayIndex(isoDate());

  const generate = useMutation({
    mutationFn: () =>
      generateMealPlan({
        data: {
          goal: profile.goal,
          body_type: profile.body_type,
          weight_kg: Number(profile.weight_kg),
          calorie_target: Number(profile.calorie_target),
          protein_target: Number(profile.protein_target),
          carb_target: Number(profile.carb_target),
          fat_target: Number(profile.fat_target),
          preference: preference.trim() || undefined,
        },
      }),
  });

  async function run() {
    if (!profile?.calorie_target) {
      toast.error("Set your profile first so I know your targets.");
      return;
    }
    try {
      const res = await generate.mutateAsync();
      await base44.entities.MealPlan.updateMany({ active: true }, { $set: { active: false } });
      await base44.entities.MealPlan.create({
        title: res?.title || "My meal plan",
        goal: profile.goal,
        calorie_target: profile.calorie_target,
        note: res?.note || "",
        active: true,
        days: res?.days || [],
      });
      await qc.invalidateQueries({ queryKey: ["meal-plan"] });
      toast.success("Your 7-day meal plan is ready.");
    } catch (e) {
      toast.error("Couldn't build the plan right now. Try again.");
    }
  }

  async function logMeal(meal) {
    setLogging(true);
    try {
      await base44.entities.MealLog.create({
        date: isoDate(),
        meal_type: meal.meal_type,
        food_name: meal.title,
        quantity: "1 serving",
        calories: Number(meal.calories) || 0,
        protein: Number(meal.protein) || 0,
        carbs: Number(meal.carbs) || 0,
        fat: Number(meal.fat) || 0,
        from_plan: true,
      });
      await qc.invalidateQueries({ queryKey: ["meal-logs"] });
      await qc.invalidateQueries({ queryKey: ["logs-between"] });
      toast.success(`${meal.meal_type} logged.`);
    } catch (e) {
      toast.error("Couldn't log that meal.");
    }
    setLogging(false);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Fuel"
        title={plan?.title || "Your meal plan"}
        description={
          plan?.note ||
          "A 7-day plan built around your calorie and macro targets — then log the meals you actually eat against it."
        }
      >
        <span className="font-heading text-[11px] uppercase tracking-[0.2em] text-white/35">
          {plan?.calorie_target ? `${plan.calorie_target.toLocaleString("en-US")} kcal/day` : ""}
        </span>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-3 rounded-[3px] border border-white/[0.07] bg-card/60 p-5 sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">
              Preferences (optional)
            </p>
            <Input
              value={preference}
              onChange={(e) => setPreference(e.target.value)}
              placeholder="e.g. vegetarian, no dairy, quick meals under 20 minutes"
              className="mt-1.5 border-white/10 bg-white/[0.03] text-white placeholder:text-white/25"
            />
          </div>
          <button
            type="button"
            onClick={run}
            disabled={generate.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-primary px-5 py-3 font-heading text-[11px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
          >
            {generate.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {generate.isPending ? "Building your week…" : plan ? "Regenerate plan" : "Generate my plan"}
          </button>
        </div>

        {isLoading ? (
          <p className="py-16 text-center font-heading text-[11px] uppercase tracking-[0.22em] text-white/30">Loading…</p>
        ) : plan?.days?.length ? (
          <Accordion
            type="single"
            collapsible
            defaultValue={`day-${todayIndex}`}
            className="mt-6 space-y-2"
          >
            {plan.days.map((day) => (
              <AccordionItem
                key={day.day_index}
                value={`day-${day.day_index}`}
                className="rounded-[3px] border border-white/[0.07] bg-card/40 px-4"
              >
                <AccordionTrigger className="font-heading text-[13px] uppercase tracking-[0.18em] text-white/80 hover:no-underline">
                  {day.label}
                  {day.day_index === todayIndex ? (
                    <span className="ml-2 rounded-[2px] border border-primary/40 px-1.5 py-0.5 text-[9px] text-primary">today</span>
                  ) : null}
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <MealDay day={day} onLog={logMeal} logging={logging} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="mt-6 rounded-[3px] border border-dashed border-white/10 py-16 text-center">
            <p className="text-[13px] text-white/40">
              No meal plan yet. Generate one and it will land here, day by day.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}