import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ACTIVITY, BODY_TYPES, EQUIPMENT_OPTIONS, GOALS } from "@/lib/plan-engine";
import { regeneratePlan, saveProfile } from "@/lib/profile-actions";
import { NumberField, OptionGrid, SectionLabel, TextField } from "@/components/profile/ProfileFields";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

const DEFAULTS = {
  display_name: "",
  body_type: "mesomorph",
  goal: "build_muscle",
  sex: "male",
  age: 28,
  height_cm: 175,
  weight_kg: 75,
  activity_level: "moderate",
  training_days: 4,
  equipment: "full_gym",
};

const DAY_OPTIONS = [2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} days`, blurb: n <= 3 ? "Minimum effective" : n >= 6 ? "High frequency" : "Balanced" }));

export default function OnboardingWizard({ profile }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ ...DEFAULTS, ...(profile || {}) });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const qc = useQueryClient();

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function finish() {
    setSaving(true);
    setError("");
    try {
      const { record } = await saveProfile(profile?.id, form);
      await regeneratePlan({ ...form, ...record });
      await qc.invalidateQueries();
      navigate({ to: "/" });
    } catch (e) {
      setError(e?.message || "Something went wrong generating your plan. Try again.");
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
      <div className="flex items-center gap-3">
        {[0, 1].map((i) => (
          <span
            key={i}
            className={`h-[2px] flex-1 rounded-full transition-all ${i <= step ? "bg-primary" : "bg-white/10"}`}
          />
        ))}
      </div>
      <p className="mt-4 font-heading text-[11px] uppercase tracking-[0.22em] text-white/35">
        Step {step + 1} of 2 · {step === 0 ? "Your body" : "Your training"}
      </p>

      {step === 0 ? (
        <div className="mt-7 space-y-6">
          <div>
            <h2 className="font-display text-3xl text-white">Start with what you're working with.</h2>
            <p className="mt-2 text-[13px] text-white/45">
              Body type decides volume and calorie strategy — the plan is built around yours.
            </p>
          </div>

          <TextField label="Name" value={form.display_name} onChange={(v) => set({ display_name: v })} placeholder="What should we call you?" />

          <div>
            <SectionLabel>Body type</SectionLabel>
            <OptionGrid
              value={form.body_type}
              onChange={(v) => set({ body_type: v })}
              options={Object.entries(BODY_TYPES).map(([value, v]) => ({ value, label: v.label, blurb: v.blurb }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Age" value={form.age} onChange={(v) => set({ age: v })} suffix="yrs" min={14} max={90} />
            <NumberField label="Height" value={form.height_cm} onChange={(v) => set({ height_cm: v })} suffix="cm" min={120} max={230} />
            <NumberField label="Weight" value={form.weight_kg} onChange={(v) => set({ weight_kg: v })} suffix="kg" min={35} max={250} step={0.5} />
            <div>
              <SectionLabel>Sex</SectionLabel>
              <OptionGrid
                columns="grid-cols-2"
                value={form.sex}
                onChange={(v) => set({ sex: v })}
                options={[
                  { value: "male", label: "Male" },
                  { value: "female", label: "Female" },
                ]}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] bg-primary px-6 py-3.5 font-heading text-[13px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition hover:bg-primary/90"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="mt-7 space-y-6">
          <div>
            <h2 className="font-display text-3xl text-white">Now the work.</h2>
            <p className="mt-2 text-[13px] text-white/45">
              Goal, availability and equipment. The week and your macros get written from this.
            </p>
          </div>

          <div>
            <SectionLabel>Primary goal</SectionLabel>
            <OptionGrid
              value={form.goal}
              onChange={(v) => set({ goal: v })}
              columns="sm:grid-cols-4"
              options={Object.entries(GOALS).map(([value, v]) => ({ value, label: v.label }))}
            />
          </div>

          <div>
            <SectionLabel>Activity outside training</SectionLabel>
            <OptionGrid
              value={form.activity_level}
              onChange={(v) => set({ activity_level: v })}
              columns="sm:grid-cols-2"
              options={Object.entries(ACTIVITY).map(([value, v]) => ({ value, label: v.label }))}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <SectionLabel>Training days</SectionLabel>
              <OptionGrid
                value={form.training_days}
                onChange={(v) => set({ training_days: v })}
                columns="grid-cols-3"
                options={DAY_OPTIONS}
              />
            </div>
            <div>
              <SectionLabel>Equipment</SectionLabel>
              <OptionGrid
                value={form.equipment}
                onChange={(v) => set({ equipment: v })}
                columns="grid-cols-1"
                options={Object.entries(EQUIPMENT_OPTIONS).map(([value, v]) => ({ value, label: v.label }))}
              />
            </div>
          </div>

          {error ? <p className="text-[12px] text-accent">{error}</p> : null}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="inline-flex items-center gap-2 rounded-[2px] border border-white/15 px-5 py-3.5 font-heading text-[12px] uppercase tracking-[0.18em] text-white/60 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button
              type="button"
              onClick={finish}
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-[2px] bg-primary px-6 py-3.5 font-heading text-[13px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Writing your week…
                </>
              ) : (
                <>
                  Generate my plan <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}