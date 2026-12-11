import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import BodyMap from "@/components/anatomy/BodyMap";
import MusclePanel from "@/components/anatomy/MusclePanel";
import { useProfile } from "@/hooks/data";

export const Route = createFileRoute("/_authed/anatomy")({
  head: () => ({ meta: [{ title: "NutriFit — Muscle atlas" }] }),
  component: AnatomyPage,
});

function AnatomyPage() {
  const [selected, setSelected] = useState("chest");
  const { data: profile } = useProfile();

  return (
    <div>
      <PageHeader
        eyebrow="Learning"
        title="The muscle atlas"
        description="A faceless anatomical figure with the fibres drawn in. Pick a region to see its anatomy, why it matters for your goal, and the movements that build it."
      />

      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
        <div className="glass-card p-6 lg:sticky lg:top-8 lg:self-start">
          <BodyMap selected={selected} onSelect={setSelected} />
        </div>
        <div className="glass-card p-6">
          <MusclePanel muscleId={selected} goal={profile?.goal} />
        </div>
      </div>
    </div>
  );
}