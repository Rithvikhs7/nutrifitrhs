import { useState } from "react";
import { MUSCLES } from "@/data/muscles";
import MuscleFigure from "@/components/anatomy/MuscleFigure";
import { cn } from "@/lib/utils";

export default function BodyMap({ selected, onSelect, className }) {
  const [view, setView] = useState("front");
  const [hover, setHover] = useState(null);

  return (
    <div className={cn("", className)}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">Anatomy map</p>
        <div className="flex rounded-full border border-border bg-secondary p-1">
          {["front", "back"].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={cn(
                "rounded-full px-5 py-2 font-heading text-[15px] font-semibold capitalize transition",
                view === v
                  ? "bg-primary text-primary-foreground shadow-[0_10px_20px_-10px_rgba(59,43,184,0.7)]"
                  : "text-muted-foreground hover:text-primary",
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[360px]">
        <MuscleFigure
          view={view}
          selected={selected}
          hover={hover}
          onSelect={onSelect}
          onHover={setHover}
          interactive
          className="h-[520px]"
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {MUSCLES.filter((m) => m.view === view).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelect(m.id)}
            onMouseEnter={() => setHover(m.id)}
            onMouseLeave={() => setHover(null)}
            className={cn(
              "rounded-full border px-4 py-2 font-heading text-[15px] font-semibold transition",
              selected === m.id || hover === m.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-white/70 text-ink/70 hover:border-primary/50 hover:text-primary",
            )}
          >
            {m.name}
          </button>
        ))}
      </div>
    </div>
  );
}