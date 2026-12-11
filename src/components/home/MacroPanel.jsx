import { Link } from "@tanstack/react-router";

function Ring({ pct }) {
  const r = 82;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
      <defs>
        <linearGradient id="nfRing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7A4DFF" />
          <stop offset="100%" stopColor="#2F6BFF" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r={r} fill="none" stroke="#E9E4FF" strokeWidth="16" />
      <circle
        cx="100"
        cy="100"
        r={r}
        fill="none"
        stroke="url(#nfRing)"
        strokeWidth="16"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c - (c * Math.min(100, pct)) / 100}
        style={{ transition: "stroke-dashoffset 900ms ease-out" }}
      />
    </svg>
  );
}

export default function MacroPanel({ totals, targets }) {
  const target = Number(targets?.calorie_target) || 0;
  const eaten = Math.round(totals?.calories || 0);
  const pct = target ? Math.round((eaten / target) * 100) : 0;
  const left = Math.max(0, target - eaten);

  const rows = [
    { label: "Protein", value: Math.round(totals?.protein || 0), target: targets?.protein_target, bar: "bg-primary" },
    { label: "Carbs", value: Math.round(totals?.carbs || 0), target: targets?.carb_target, bar: "bg-sapphire" },
    { label: "Fat", value: Math.round(totals?.fat || 0), target: targets?.fat_target, bar: "bg-gold" },
  ];

  return (
    <section id="macros" className="glass-card flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Nutrition · today</p>
          <h2 className="section-title mt-1.5 text-[26px]">Fuel</h2>
        </div>
        <Link to="/nutrition" className="btn-ghost px-3.5 py-2 text-[15px]">
          Log food
        </Link>
      </div>

      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative h-[190px] w-[190px] shrink-0">
          <Ring pct={pct} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="numeral text-[42px]">{left.toLocaleString("en-US")}</span>
            <span className="mt-1 font-heading text-[14px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
              kcal left
            </span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-4">
          {rows.map((m) => (
            <div key={m.label}>
              <div className="flex items-baseline justify-between">
                <span className="font-heading text-[16px] font-semibold text-ink">{m.label}</span>
                <span className="text-[15px] text-muted-foreground">
                  {m.value} / {Math.round(m.target || 0)}g
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className={`h-full rounded-full ${m.bar} transition-all duration-700`}
                  style={{ width: `${m.target ? Math.min(100, (m.value / m.target) * 100) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
        <span className="text-[15px] text-muted-foreground">
          {eaten.toLocaleString("en-US")} of {target.toLocaleString("en-US")} kcal logged
        </span>
        <Link
          to="/meal-plan"
          className="font-heading text-[15px] font-semibold text-primary hover:underline"
        >
          Meal plan →
        </Link>
      </div>
    </section>
  );
}