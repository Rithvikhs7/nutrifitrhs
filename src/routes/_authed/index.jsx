import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import HomeHero from "@/components/home/HomeHero";
import TodaySession from "@/components/home/TodaySession";
import MacroPanel from "@/components/home/MacroPanel";
import AnatomyTeaser from "@/components/home/AnatomyTeaser";
import LibraryRail from "@/components/home/LibraryRail";
import ProfileSnapshot from "@/components/home/ProfileSnapshot";
import {
  useActivePlan,
  useExercises,
  useLogsBetween,
  useMealLogs,
  useProfile,
  useWorkoutLogs,
} from "@/hooks/data";
import { MUSCLE_ID_BY_NAME } from "@/data/muscles";
import { addDays, dayIndex, isoDate, sumMacros, weekStart } from "@/lib/nutrition";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "NutriFit — Home" }] }),
  component: HomePage,
});

function StatBlock({ value, unit, label, hint }) {
  return (
    <div className="glass-card p-6">
      <p className="eyebrow">{label}</p>
      <p className="mt-3 numeral">
        {value}
        {unit ? <span className="ml-1.5 font-heading text-[18px] font-bold text-royal">{unit}</span> : null}
      </p>
      <p className="mt-2 text-[15px] text-muted-foreground">{hint}</p>
    </div>
  );
}

function HomePage() {
  const today = isoDate();
  const di = dayIndex(today);
  const navigate = useNavigate();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: plan } = useActivePlan();
  const { data: mealLogs = [] } = useMealLogs(today);
  const { data: workoutLogs = [] } = useWorkoutLogs(today);
  const { data: exercises = [] } = useExercises();
  const { data: week } = useLogsBetween(weekStart(today), addDays(today, 6));

  useEffect(() => {
    if (!profileLoading && profile === null) navigate({ to: "/onboarding" });
  }, [profileLoading, profile, navigate]);

  const streak = useMemo(() => {
    const done = new Set((week?.workouts || []).filter((w) => w.done).map((w) => w.date));
    let n = 0;
    let cursor = today;
    while (done.has(cursor)) {
      n += 1;
      cursor = addDays(cursor, -1);
    }
    return n;
  }, [week, today]);

  if (profileLoading || !profile) {
    return (
      <div className="py-28 text-center font-heading text-[16px] font-semibold text-muted-foreground">
        Loading your week…
      </div>
    );
  }

  const day = plan?.days?.find((d) => d.day_index === di);
  const totals = sumMacros(mealLogs);

  const sessionsDone = new Set((week?.workouts || []).filter((w) => w.done).map((w) => w.date)).size;
  const setsDone = (week?.workouts || []).reduce((n, w) => n + (Number(w.sets_done) || 0), 0);
  const weekCalories = sumMacros(week?.meals || []).calories;
  const avgCalories = Math.round(weekCalories / 7);

  const teaserMuscle = MUSCLE_ID_BY_NAME[day?.exercises?.[0]?.muscle] || "chest";

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <HomeHero
            profile={profile}
            plan={plan}
            today={today}
            logs={week?.workouts || workoutLogs}
            streak={streak}
          />
        </div>
        <div className="lg:col-span-4">
          <MacroPanel totals={totals} targets={profile} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <StatBlock
          label="Sessions this week"
          value={sessionsDone}
          hint={`of ${plan?.days?.filter((d) => !d.rest).length || profile.training_days || 0} planned`}
        />
        <StatBlock label="Sets completed" value={setsDone} hint="logged this week" />
        <StatBlock
          label="Average intake"
          value={avgCalories.toLocaleString("en-US")}
          unit="kcal"
          hint={`target ${(profile.calorie_target || 0).toLocaleString("en-US")} / day`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {plan && day ? (
            <TodaySession day={day} logs={workoutLogs} date={today} />
          ) : (
            <section className="glass-card p-8">
              <p className="eyebrow">No week yet</p>
              <h2 className="section-title mt-2 text-[30px]">Generate your training week</h2>
              <p className="mt-3 max-w-md body-copy">
                Your profile is saved. One click builds a full split from your body type and available
                days.
              </p>
              <Link to="/profile" className="btn-royal mt-5">
                Build the week
              </Link>
            </section>
          )}
        </div>
        <div className="lg:col-span-4">
          <AnatomyTeaser muscle={teaserMuscle} />
        </div>
      </div>

      <ProfileSnapshot profile={profile} />

      <LibraryRail exercises={exercises} />
    </div>
  );
}