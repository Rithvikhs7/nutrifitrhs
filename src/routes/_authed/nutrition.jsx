import { createFileRoute, useNavigate } from "@tanstack/react-router";
import PageHeader from "@/components/PageHeader";
import MacroSummary from "@/components/nutrition/MacroSummary";
import MealSection from "@/components/nutrition/MealSection";
import { useMealLogs, useProfile } from "@/hooks/data";
import { MEAL_TYPES, addDays, isoDate, prettyDate, sumMacros } from "@/lib/nutrition";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_authed/nutrition")({
  validateSearch: (search) => ({
    date: typeof search.date === "string" ? search.date : undefined,
  }),
  head: () => ({ meta: [{ title: "NutriFit — Nutrition" }] }),
  component: NutritionPage,
});

function NutritionPage() {
  const { date: dateParam } = Route.useSearch();
  const navigate = useNavigate();
  const date = dateParam || isoDate();
  const { data: profile } = useProfile();
  const { data: logs = [] } = useMealLogs(date);
  const totals = sumMacros(logs);

  const go = (delta) => navigate({ to: "/nutrition", search: { date: addDays(date, delta) } });

  return (
    <div>
      <PageHeader eyebrow="Fuel" title="Nutrition log" description="Log what you actually ate. Calories and macros roll up against the targets your profile generated.">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous day"
            className="rounded-[2px] border border-white/12 p-2 text-white/50 transition hover:border-primary/50 hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[9.5rem] text-center font-heading text-[11px] uppercase tracking-[0.16em] text-white/70">
            {prettyDate(date)}
          </span>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next day"
            className="rounded-[2px] border border-white/12 p-2 text-white/50 transition hover:border-primary/50 hover:text-white"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <MacroSummary totals={totals} targets={profile} />

        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {MEAL_TYPES.map((type) => (
            <MealSection
              key={type}
              mealType={type}
              date={date}
              logs={logs.filter((l) => l.meal_type === type)}
            />
          ))}
        </div>

        <p className="mt-5 text-[11px] text-white/25">
          Entries are saved to your account and count toward the weekly review.
        </p>
      </div>
    </div>
  );
}