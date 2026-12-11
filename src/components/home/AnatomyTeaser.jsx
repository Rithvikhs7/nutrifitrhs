import { Link } from "@tanstack/react-router";
import MuscleFigure from "@/components/anatomy/MuscleFigure";
import { MUSCLE_BY_ID } from "@/data/muscles";
import { MoveUpRight } from "lucide-react";

export default function AnatomyTeaser({ muscle = "chest" }) {
  const info = MUSCLE_BY_ID[muscle] || MUSCLE_BY_ID.chest;
  const view = info?.view === "back" ? "back" : "front";

  return (
    <section id="atlas" className="glass-card flex flex-col overflow-hidden p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">The atlas</p>
          <h2 className="section-title mt-1.5 text-[26px]">Muscle focus</h2>
        </div>
        <Link to="/anatomy" className="btn-ghost px-3.5 py-2 text-[15px]">
          Open atlas
        </Link>
      </div>

      <div className="relative mt-2 flex-1">
        <div className="mx-auto h-[300px] w-full max-w-[230px]">
          <MuscleFigure view={view} primary={[info?.id || "chest"]} />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/85 to-transparent" />
      </div>

      <div className="relative mt-1">
        <p className="font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Today targets
        </p>
        <p className="mt-1 font-display text-[24px] font-extrabold tracking-[-0.02em] text-ink">
          {info?.name}
        </p>
        <p className="mt-1 text-[15px] text-muted-foreground">{info?.latin}</p>
        <Link
          to="/anatomy"
          className="mt-4 inline-flex items-center gap-1.5 font-heading text-[15px] font-semibold text-primary hover:underline"
        >
          See the fibres <MoveUpRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}