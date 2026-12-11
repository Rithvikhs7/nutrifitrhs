import { Link } from "@tanstack/react-router";
import { ACTIVITY, BODY_TYPES, EQUIPMENT_OPTIONS, GOALS } from "@/lib/plan-engine";
import { Pencil } from "lucide-react";

function DataPoint({ label, value, unit }) {
  return (
    <div className="rounded-[18px] bg-secondary/70 px-4 py-3.5">
      <p className="font-heading text-[12px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-[22px] font-extrabold tracking-[-0.02em] text-ink">
        {value ?? "—"}
        {unit && value ? <span className="ml-1 text-[14px] font-semibold text-royal">{unit}</span> : null}
      </p>
    </div>
  );
}

export default function ProfileSnapshot({ profile }) {
  const points = [
    { label: "Body type", value: BODY_TYPES[profile?.body_type]?.label },
    { label: "Goal", value: GOALS[profile?.goal]?.label },
    { label: "Weight", value: profile?.weight_kg, unit: "kg" },
    { label: "Height", value: profile?.height_cm, unit: "cm" },
    { label: "Age", value: profile?.age },
    { label: "Training days", value: profile?.training_days, unit: "/ wk" },
    { label: "Calories", value: profile?.calorie_target, unit: "kcal" },
    { label: "Protein", value: profile?.protein_target, unit: "g" },
  ];

  return (
    <section className="glass-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Your data</p>
          <h2 className="section-title mt-1.5 text-[26px]">The numbers we train by</h2>
        </div>
        <Link to="/profile" className="btn-ghost px-3.5 py-2 text-[15px]">
          <Pencil className="h-4 w-4" /> Edit profile
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {points.map((p) => (
          <DataPoint key={p.label} {...p} />
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[18px] border border-border px-4 py-3.5">
          <p className="font-heading text-[12px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Activity level
          </p>
          <p className="mt-1 text-[16px] font-semibold text-ink">
            {ACTIVITY[profile?.activity_level]?.label || "—"}
          </p>
        </div>
        <div className="rounded-[18px] border border-border px-4 py-3.5">
          <p className="font-heading text-[12px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
            Equipment
          </p>
          <p className="mt-1 text-[16px] font-semibold text-ink">
            {EQUIPMENT_OPTIONS[profile?.equipment]?.label || "—"}
          </p>
        </div>
      </div>
    </section>
  );
}