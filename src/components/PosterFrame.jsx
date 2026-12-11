import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const TONES = {
  gold: "from-[#5A3DF0] via-[#3B2BB8] to-[#241A85]",
  crimson: "from-[#7A4DFF] via-[#4A33D6] to-[#241A85]",
  steel: "from-[#2F6BFF] via-[#3B2BB8] to-[#241A85]",
  ember: "from-[#F2B531] via-[#7A4DFF] to-[#241A85]",
};

/**
 * Poster card: full-bleed artwork, royal scrim, large title.
 */
export default function PosterFrame({
  title,
  eyebrow,
  meta,
  image,
  tone = "gold",
  ratio = "aspect-[4/5]",
  className,
  children,
}) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[28px] border border-white/70 bg-white/70 shadow-[0_22px_50px_-28px_rgba(58,36,160,0.45)] transition-all duration-500",
        "hover:-translate-y-1.5 hover:shadow-[0_34px_60px_-28px_rgba(58,36,160,0.55)]",
        className,
      )}
    >
      <div className={cn("relative w-full overflow-hidden", ratio)}>
        {image ? (
          <Image
            src={image}
            alt={title}
            fittingType="fill"
            className="h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className={cn("h-full w-full bg-gradient-to-br", TONES[tone] || TONES.gold)} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#1E1670] via-[#1E1670]/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent opacity-70" />

        <div className="absolute inset-x-0 bottom-0 p-5">
          {eyebrow ? (
            <p className="font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-gold">
              {eyebrow}
            </p>
          ) : null}
          <h3 className="mt-1.5 font-display text-[22px] font-extrabold leading-[1.05] tracking-[-0.02em] text-white">
            {title}
          </h3>
          {meta ? <p className="mt-1.5 text-[14px] text-white/80">{meta}</p> : null}
        </div>
        {children}
      </div>
    </div>
  );
}