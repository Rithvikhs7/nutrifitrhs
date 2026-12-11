import { Link } from "@tanstack/react-router";
import PosterFrame from "@/components/PosterFrame";

export default function ExerciseCard({ exercise }) {
  return (
    <Link
      to="/exercises/$exerciseId"
      params={{ exerciseId: exercise.id }}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <PosterFrame
        title={exercise.name}
        eyebrow={exercise.primary_muscle}
        meta={`${exercise.equipment} · ${exercise.difficulty}`}
        image={exercise.poster_url}
        tone={exercise.mechanics === "Compound" ? "gold" : "crimson"}
      />
    </Link>
  );
}