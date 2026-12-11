import { createFileRoute, useNavigate } from "@tanstack/react-router";
import PageHeader from "@/components/PageHeader";
import { useActivePlan, useLogsBetween, useProfile } from "@/hooks/data";
import { addDays, formatShort, isoDate, sumMacros, weekDates, weekStart } from "@/lib/nutrition";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis } from
"recharts";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_authed/review")({
  validateSearch: (search) => ({
    w: search.w === undefined ? undefined : Number(search.w)
  }),
  head: () => ({ meta: [{ title: "NutriFit — Weekly review" }] }),
  component: ReviewPage
});

function ReviewPage() {
  const today = isoDate();
  const { w } = Route.useSearch();
  const navigate = useNavigate();
  const offset = Number.isFinite(w) ? w : 0;
  const start = addDays(weekStart(today), offset * 7);
  const dates = weekDates(start);
  const end = dates[6];

  const { data: profile } = useProfile();
  const { data: plan } = useActivePlan();
  const { data, isLoading } = useLogsBetween(start, end);
  const meals = data?.meals || [];
  const workouts = data?.workouts || [];

  const target = Number(profile?.calorie_target) || 0;

  const perDay = dates.map((iso) => {
    const dayMeals = meals.filter((m) => m.date === iso);
    const dayWorkouts = workouts.filter((wk) => wk.date === iso);
    const macros = sumMacros(dayMeals);
    return {
      iso,
      label: formatShort(iso),
      calories: Math.round(macros.calories),
      protein: Math.round(macros.protein),
      logged: dayMeals.length > 0,
      liftsDone: dayWorkouts.filter((wk) => wk.done).length,
      setsDone: dayWorkouts.reduce((a, wk) => a + (Number(wk.sets_done) || 0), 0)
    };
  });

  const loggedDays = perDay.filter((d) => d.logged);
  const avgCalories = loggedDays.length ?
  Math.round(loggedDays.reduce((a, d) => a + d.calories, 0) / loggedDays.length) :
  0;
  const avgProtein = loggedDays.length ?
  Math.round(loggedDays.reduce((a, d) => a + d.protein, 0) / loggedDays.length) :
  0;
  const sessions = perDay.filter((d) => d.liftsDone > 0).length;
  const totalSets = perDay.reduce((a, d) => a + d.setsDone, 0);
  const plannedSessions = (plan?.days || []).filter((d) => !d.rest).length;

  const stats = [
  { label: "Sessions trained", value: `${sessions}`, sub: plannedSessions ? `of ${plannedSessions} planned` : "" },
  { label: "Sets completed", value: `${totalSets}`, sub: "across the week" },
  { label: "Avg daily calories", value: avgCalories ? avgCalories.toLocaleString("en-US") : "—", sub: target ? `target ${target.toLocaleString("en-US")}` : "" },
  { label: "Avg protein", value: avgProtein ? `${avgProtein}g` : "—", sub: profile?.protein_target ? `target ${profile.protein_target}g` : "" }];


  return (
    <div>
      <PageHeader
        eyebrow="Progress"
        title="Weekly review"
        description="What you actually did, next to what was planned. Nutrition adherence is measured on the days you logged.">
        
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate({ to: "/review", search: { w: offset - 1 } })}
            aria-label="Previous week"
            className="rounded-[2px] border border-white/12 p-2 text-white/50 transition hover:border-primary/50 hover:text-white">
            
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[9.5rem] text-center font-heading text-[11px] uppercase tracking-[0.16em] text-white/70">
            {formatShort(start)} — {formatShort(end)}
          </span>
          <button
            type="button"
            onClick={() => navigate({ to: "/review", search: { w: offset + 1 } })}
            aria-label="Next week"
            className="rounded-[2px] border border-white/12 p-2 text-white/50 transition hover:border-primary/50 hover:text-white">
            
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 bg-[#1d1c22]">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((s) =>
          <div key={s.label} className="rounded-[3px] border border-white/[0.07] p-4 bg-[hsl(var(--ink))]">
              <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">{s.label}</p>
              <p className="mt-1.5 font-heading text-3xl font-semibold text-white">{s.value}</p>
              {s.sub ? <p className="text-[11px] text-white/30">{s.sub}</p> : null}
            </div>
          )}
        </div>

        <div className="mt-6 rounded-[3px] border border-white/[0.07] p-5 bg-[hsl(var(--gold))]">
          <div className="flex items-baseline justify-between">
            <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">Calories per day</p>
            {target ? <p className="text-[10px] uppercase tracking-[0.14em] text-primary/70">target {target}</p> : null}
          </div>
          <div className="mt-4 h-[220px]">
            {isLoading ?
            <p className="pt-16 text-center text-[12px] text-white/30">Loading…</p> :

            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={perDay} margin={{ top: 4, right: 4, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#22222C" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: "#8A8794", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#8A8794", fontSize: 10 }} axisLine={false} tickLine={false} className="opacity-100" />
                  <Tooltip
                  contentStyle={{ background: "#12121A", border: "1px solid #26262F", borderRadius: 2, fontSize: 12 }}
                  labelStyle={{ color: "#E7E1D4" }} />
                
                  {target ? <ReferenceLine y={target} stroke="#F5C518" strokeDasharray="4 4" /> : null}
                  <Bar dataKey="calories" fill="#F5C518" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            }
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[3px] border border-white/[0.07] bg-[#211764]">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/[0.07] font-heading text-[10px] uppercase tracking-[0.18em] text-white/35">
                <th className="px-4 py-2.5 font-medium text-xl text-left">Day</th>
                <th className="px-4 py-2.5 font-medium text-xl">Calories</th>
                <th className="px-4 py-2.5 font-medium text-xl">Protein</th>
                <th className="px-4 py-2.5 font-medium text-xl">Lifts done</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {perDay.map((d) =>
              <tr key={d.iso} className="text-[13px] text-white/70">
                  <td className="px-4 py-2.5">{d.label}</td>
                  <td className="px-4 py-2.5">{d.logged ? d.calories.toLocaleString("en-US") : <span className="text-white/25">not logged</span>}</td>
                  <td className="px-4 py-2.5">{d.logged ? `${d.protein}g` : "—"}</td>
                  <td className="px-4 py-2.5">
                    {d.liftsDone ? <span className="text-primary">{d.liftsDone}</span> : <span className="text-white/25">0</span>}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>);

}