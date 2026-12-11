export default function MacroSummary({ totals, targets }) {
  const rows = [
    { key: "calories", label: "Calories", value: Math.round(totals.calories), target: targets?.calorie_target, unit: "", bar: "bg-primary" },
    { key: "protein", label: "Protein", value: Math.round(totals.protein), target: targets?.protein_target, unit: "g", bar: "bg-primary" },
    { key: "carbs", label: "Carbs", value: Math.round(totals.carbs), target: targets?.carb_target, unit: "g", bar: "bg-sapphire" },
    { key: "fat", label: "Fat", value: Math.round(totals.fat), target: targets?.fat_target, unit: "g", bar: "bg-gold" },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {rows.map((r) => {
        const pct = r.target ? Math.min(100, (r.value / r.target) * 100) : 0;
        const over = r.target && r.value > r.target;
        return (
          <div key={r.key} className="glass-card p-5">
            <p className="font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {r.label}
            </p>
            <p className="mt-2 font-display text-[30px] font-extrabold leading-none tracking-[-0.03em] text-ink">
              {r.value.toLocaleString("en-US")}
              <span className="ml-1 font-heading text-[14px] font-semibold text-muted-foreground">
                / {Math.round(r.target || 0)}
                {r.unit}
              </span>
            </p>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-secondary">
              <div
                className={`h-full rounded-full transition-all duration-500 ${over ? "bg-destructive" : r.bar}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}