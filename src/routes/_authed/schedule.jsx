import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import PageHeader from "@/components/PageHeader";
import DayPlan from "@/components/schedule/DayPlan";
import { useActivePlan, useProfile, useWorkoutLogs } from "@/hooks/data";
import { regeneratePlan } from "@/lib/profile-actions";
import { addDays, dayIndex, isoDate, weekStart } from "@/lib/nutrition";
import { Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/schedule")({
  validateSearch: (search) => ({
    day: search.day === undefined ? undefined : Number(search.day),
  }),
  head: () => ({ meta: [{ title: "NutriFit — Weekly schedule" }] }),
  component: SchedulePage,
});

function SchedulePage() {
  const today = isoDate();
  const { day: dayParam } = Route.useSearch();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: plan, isLoading } = useActivePlan();
  const { data: profile } = useProfile();
  const selected = dayParam === undefined ? dayIndex(today) : dayParam;
  const selectedDate = addDays(weekStart(today), selected);
  const { data: logs = [] } = useWorkoutLogs(selectedDate);
  const [rebuilding, setRebuilding] = useState(false);

  const day = plan?.days?.find((d) => d.day_index === selected);

  async function rebuild() {
    if (!profile) return;
    setRebuilding(true);
    await regeneratePlan(profile);
    await qc.invalidateQueries();
    setRebuilding(false);
  }

  if (isLoading) {
    return (
      <div className="py-28 text-center font-heading text-[16px] font-semibold text-muted-foreground">
        Loading your week…
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Training"
        title={plan?.title || "Your week"}
        description={plan ? plan.note : "No plan yet — generate one from your profile."}
      >
        <button
          type="button"
          onClick={rebuild}
          disabled={rebuilding || !profile}
          className="btn-ghost disabled:opacity-50"
        >
          {rebuilding ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Regenerate
        </button>
      </PageHeader>

      {!plan || !day ? (
        <div className="glass-card p-8">
          <p className="eyebrow">Nothing programmed</p>
          <h2 className="section-title mt-2 text-[30px]">Build your training week</h2>
          <p className="mt-3 max-w-md body-copy">
            Your profile drives the split — days, volume and exercises are generated for you.
          </p>
          <Link to="/profile" className="btn-royal mt-5">
            Go to profile
          </Link>
        </div>
      ) : (
        <>
          <div className="no-scrollbar mb-5 flex gap-3 overflow-x-auto pb-1">
            {plan.days.map((d) => {
              const isToday = d.day_index === dayIndex(today);
              const active = selected === d.day_index;
              return (
                <button
                  key={d.day_index}
                  type="button"
                  onClick={() => navigate({ to: "/schedule", search: { day: d.day_index } })}
                  className={cn(
                    "min-w-[120px] shrink-0 rounded-[22px] px-4 py-3 text-left transition",
                    active
                      ? "royal-panel text-white"
                      : "border border-white/70 bg-white/70 text-ink hover:bg-white",
                  )}
                >
                  <p
                    className={cn(
                      "font-heading text-[13px] font-bold uppercase tracking-[0.1em]",
                      active ? "text-white/80" : "text-muted-foreground",
                    )}
                  >
                    {d.label.slice(0, 3)}
                    {isToday ? " · today" : ""}
                  </p>
                  <p
                    className={cn(
                      "mt-1 font-display text-[26px] font-extrabold leading-none",
                      active ? "text-white" : "text-ink",
                    )}
                  >
                    {addDays(weekStart(today), d.day_index).slice(8, 10)}
                  </p>
                  <p
                    className={cn(
                      "mt-1 truncate text-[14px]",
                      active ? "text-white/80" : "text-muted-foreground",
                    )}
                  >
                    {d.rest ? "Rest" : d.focus}
                  </p>
                </button>
              );
            })}
          </div>

          <DayPlan plan={plan} day={day} date={selectedDate} logs={logs} />

          <p className="mt-4 text-[15px] text-muted-foreground">
            Tracking saves against {selectedDate}. Set dots light up as you finish each set; the
            circle marks the whole exercise done.
          </p>
        </>
      )}
    </div>
  );
}