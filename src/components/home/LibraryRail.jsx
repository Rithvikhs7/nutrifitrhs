import { Link } from "@tanstack/react-router";
import PosterFrame from "@/components/PosterFrame";

export default function LibraryRail({ exercises }) {
  if (!exercises?.length) return null;
  return (
    <section id="library">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">The library</p>
          <h2 className="section-title mt-2">Trending in the gym</h2>
        </div>
        <Link
          to="/exercises"
          className="font-heading text-[15px] font-semibold text-primary hover:underline"
        >
          View all →
        </Link>
      </div>

      <div className="no-scrollbar mt-5 flex gap-5 overflow-x-auto pb-2">
        {exercises.slice(0, 6).map((ex) => (
          <Link
            key={ex.id}
            to="/exercises/$exerciseId"
            params={{ exerciseId: ex.id }}
            className="w-[70%] shrink-0 sm:w-[44%] lg:w-[280px]"
          >
            <PosterFrame
              title={ex.name}
              eyebrow={ex.primary_muscle}
              meta={`${ex.equipment} · ${ex.difficulty}`}
              image={ex.poster_url}
            />
          </Link>
        ))}
      </div>
    </section>
  );
}