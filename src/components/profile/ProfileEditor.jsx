import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ACTIVITY, BODY_TYPES, EQUIPMENT_OPTIONS, GOALS, computeTargets } from "@/lib/plan-engine";
import { regeneratePlan, saveProfile } from "@/lib/profile-actions";
import { NumberField, OptionGrid, SectionLabel, TextField } from "@/components/profile/ProfileFields";
import { Loader2, RefreshCw } from "lucide-react";

const DAY_OPTIONS = [2, 3, 4, 5, 6].map((n) => ({ value: n, label: `${n} days` }));

export default function ProfileEditor({ profile }) {
  const [form, setForm] = useState({ ...profile });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const qc = useQueryClient();

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const preview = computeTargets(form);

  async function save() {
    setSaving(true);
    setMessage("");
    try {
      const { record } = await saveProfile(profile.id, form);
      await qc.invalidateQueries();
      setForm({ ...form, ...record });
      setMessage("Profile saved and targets recalculated.");
    } catch (e) {
      setMessage(e?.message || "Could not save. Try again.");
    }
    setSaving(false);
  }

  async function rebuild() {
    setSaving(true);
    setMessage("");
    try {
      await saveProfile(profile.id, form);
      await regeneratePlan({ ...form, ...computeTargets(form) });
      await qc.invalidateQueries();
      setMessage("A fresh week has been generated.");
    } catch (e) {
      setMessage(e?.message || "Could not regenerate the plan.");
    }
    setSaving(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-6 rounded-[3px] border border-white/[0.07] p-6 bg-[#382020]">
        <TextField label="Name" value={form.display_name || ""} onChange={(v) => set({ display_name: v })} placeholder="Your name" />

        <div>
          <SectionLabel>Body type</SectionLabel>
          <OptionGrid
            value={form.body_type}
            onChange={(v) => set({ body_type: v })}
            options={Object.entries(BODY_TYPES).map(([value, v]) => ({ value, label: v.label, blurb: v.blurb }))} />
          
        </div>

        <div>
          <SectionLabel>Primary goal</SectionLabel>
          <OptionGrid
            value={form.goal}
            onChange={(v) => set({ goal: v })}
            columns="sm:grid-cols-4"
            options={Object.entries(GOALS).map(([value, v]) => ({ value, label: v.label }))} />
          
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumberField label="Age" value={form.age || 28} onChange={(v) => set({ age: v })} suffix="yrs" min={14} max={90} />
          <NumberField label="Height" value={form.height_cm || 175} onChange={(v) => set({ height_cm: v })} suffix="cm" min={120} max={230} />
          <NumberField label="Weight" value={form.weight_kg || 75} onChange={(v) => set({ weight_kg: v })} suffix="kg" min={35} max={250} step={0.5} />
          <div>
            <SectionLabel>Sex</SectionLabel>
            <OptionGrid
              columns="grid-cols-2"
              value={form.sex}
              onChange={(v) => set({ sex: v })}
              options={[
              { value: "male", label: "M" },
              { value: "female", label: "F" }]
              } />
            
          </div>
        </div>

        <div>
          <SectionLabel>Activity outside training</SectionLabel>
          <OptionGrid
            value={form.activity_level}
            onChange={(v) => set({ activity_level: v })}
            columns="sm:grid-cols-2"
            options={Object.entries(ACTIVITY).map(([value, v]) => ({ value, label: v.label }))} />
          
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <SectionLabel>Training days</SectionLabel>
            <OptionGrid
              value={form.training_days}
              onChange={(v) => set({ training_days: v })}
              columns="grid-cols-3"
              options={DAY_OPTIONS} />
            
          </div>
          <div>
            <SectionLabel>Equipment</SectionLabel>
            <OptionGrid
              value={form.equipment}
              onChange={(v) => set({ equipment: v })}
              columns="grid-cols-1"
              options={Object.entries(EQUIPMENT_OPTIONS).map(([value, v]) => ({ value, label: v.label }))} />
            
          </div>
        </div>

        {message ? <p className="text-[12px] text-primary/80">{message}</p> : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-[2px] bg-primary px-6 py-3 font-heading text-[12px] font-semibold uppercase tracking-[0.18em] text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60">
            
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save profile
          </button>
          <button
            type="button"
            onClick={rebuild}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-[2px] border border-white/15 px-5 py-3 font-heading text-[12px] uppercase tracking-[0.18em] text-white/70 transition hover:border-primary/50 hover:text-white disabled:opacity-60">
            
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate week
          </button>
        </div>
      </div>

      <aside className="space-y-3">
        <div className="rounded-[3px] border border-white/[0.07] bg-card/70 p-6">
          <p className="eyebrow">Live targets</p>
          <p className="mt-3 font-display text-5xl text-white">
            {preview.calorie_target.toLocaleString("en-US")}
            <span className="ml-2 font-heading text-xs uppercase tracking-[0.18em] text-white/35">kcal</span>
          </p>
          <div className="mt-5 space-y-3">
            {[
            { label: "Protein", value: preview.protein_target, color: "#F5C518" },
            { label: "Carbs", value: preview.carb_target, color: "#C2263C" },
            { label: "Fat", value: preview.fat_target, color: "#E7E1D4" }].
            map((m) =>
            <div key={m.label} className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-white/45">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: m.color }} /> {m.label}
                </span>
                <span className="font-heading text-[15px] text-white">{m.value}g</span>
              </div>
            )}
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-white/30">
            Mifflin-St Jeor with an activity multiplier, adjusted for your goal. Numbers update as you change the form.
          </p>
        </div>
      </aside>
    </div>);

}