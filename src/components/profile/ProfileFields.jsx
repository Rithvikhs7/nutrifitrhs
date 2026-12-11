import { cn } from "@/lib/utils";

export function OptionGrid({ options, value, onChange, columns = "sm:grid-cols-3" }) {
  return (
    <div className={cn("grid grid-cols-2 gap-2", columns)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[2px] border p-3 text-left transition",
            value === o.value
              ? "border-primary/70 bg-primary/[0.07]"
              : "border-white/10 bg-white/[0.02] hover:border-white/25",
          )}
        >
          <span
            className={cn(
              "block font-heading text-[13px] uppercase tracking-[0.12em]",
              value === o.value ? "text-primary" : "text-white/80",
            )}
          >
            {o.label}
          </span>
          {o.blurb ? <span className="mt-1 block text-[11px] leading-snug text-white/40">{o.blurb}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function NumberField({ label, value, onChange, suffix, min, max, step = 1 }) {
  return (
    <label className="block">
      <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">{label}</span>
      <div className="mt-1.5 flex items-center rounded-[2px] border border-white/10 bg-white/[0.02] focus-within:border-primary/50">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full bg-transparent px-3 py-2.5 font-heading text-lg text-white outline-none"
        />
        {suffix ? (
          <span className="pr-3 font-heading text-[11px] uppercase tracking-[0.14em] text-white/30">{suffix}</span>
        ) : null}
      </div>
    </label>
  );
}

export function TextField({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-[2px] border border-white/10 bg-white/[0.02] px-3 py-2.5 text-[14px] text-white outline-none transition placeholder:text-white/25 focus:border-primary/50"
      />
    </label>
  );
}

export function SectionLabel({ children, hint }) {
  return (
    <div className="mb-2 flex items-baseline justify-between">
      <span className="font-heading text-[10px] uppercase tracking-[0.2em] text-white/40">{children}</span>
      {hint ? <span className="text-[10px] text-white/25">{hint}</span> : null}
    </div>
  );
}