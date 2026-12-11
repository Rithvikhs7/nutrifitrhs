import { Link } from "@tanstack/react-router";
import { BODY_TYPES, GOALS } from "@/lib/plan-engine";
import { addDays, dayIndex, weekStart } from "@/lib/nutrition";
import { ArrowRight, Check, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

export default function HomeHero({ profile, plan, today, logs = [], streak = 0 }) {
  const bodyLabel = BODY_TYPES[profile?.body_type]?.label || "Mesomorph";
  const goalLabel = GOALS[profile?.goal]?.label || "Build muscle";
  const start = weekStart(today);
  const todayIdx = dayIndex(today);
  const firstName = (profile?.display_name || "").split(" ")[0];

  const dayFor = (i) => plan?.days?.find((d) => d.day_index === i);

  return (
    <section className="royal-panel relative overflow-hidden rounded-[32px] p-7 sm:p-9">
      <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-[#7A4DFF]/40 blur-3xl" />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-heading text-[13px] font-bold uppercase tracking-[0.14em] text-gold">
            Today · {bodyLabel} · {goalLabel}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-heading text-[14px] font-semibold text-white">
            <Flame className="h-4 w-4 text-gold" /> {streak} day streak
          </span>
        </div>

        <h1 className="mt-4 font-display text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em] text-white sm:text-[54px]">
          {greeting()}
          {firstName ? `, ${firstName}` : ""}.
        </h1>

        <p className="mt-3 max-w-xl text-[17px] leading-relaxed text-[#E3DEFF]">
          {goalLabel} · {profile?.weight_kg || "—"} kg ·{" "}
          {(profile?.calorie_target || 0).toLocaleString("en-US")} kcal and{" "}
          {profile?.protein_target || 0}g protein a day.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            to="/schedule"
            className="inline-flex items-center gap-2 rounded-[18px] bg-white px-5 py-3 font-heading text-[16px] font-bold text-primary shadow-[0_14px_30px_-16px_rgba(10,4,50,0.7)] transition hover:-translate-y-0.5"
          >
            Open the week <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/exercises"
            className="inline-flex items-center gap-2 rounded-[18px] border border-white/35 px-5 py-3 font-heading text-[16px] font-bold text-white transition hover:bg-white/15"
          >
            Exercise library
          </Link>
        </div>

        <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1">
          {Array.from({ length: 7 }, (_, i) => {
            const date = addDays(start, i);
            const d = dayFor(i);
            const isToday = i === todayIdx;
            const complete = logs.some((l) => l.date === date && l.done);
            return (
              <div
                key={date}
                className={cn(
                  "flex min-w-[64px] flex-1 flex-col items-center gap-0.5 rounded-[18px] px-2 py-3 transition",
                  isToday ? "bg-white text-primary" : "bg-white/12 text-white",
                )}
              >
                <span className="font-heading text-[12px] font-bold uppercase tracking-[0.1em] opacity-80">
                  {LETTERS[i]}
                </span>
                <span className="font-display text-[22px] font-extrabold leading-none">
                  {date.slice(8, 10)}
                </span>
                <span
                  className={cn(
                    "mt-1 max-w-full truncate font-heading text-[11px] font-semibold",
                    isToday ? "text-primary/80" : "text-white/75",
                  )}
                >
                  {d?.rest === false ? d.focus : "Rest"}
                </span>
                {complete ? (
                  <Check className="mt-0.5 h-3.5 w-3.5 text-gold" />
                ) : isToday ? (
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-gold" />
                ) : (
                  <span className="mt-0.5 h-1.5 w-1.5" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}