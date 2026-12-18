import { Heart } from "lucide-react";
import { Link } from "react-router";
import { movieMeta } from "../lib/movies.js";
import Poster from "./Poster.jsx";
import Rating from "./Rating.jsx";
import StatusBadge from "./StatusBadge.jsx";

export default function MovieCard({ movie }) {
  return (
    <article className="group relative">
      <Poster
        movie={movie}
        className="[container-type:inline-size] transition-transform duration-200 group-hover:-translate-y-1"
      />
      {movie.isFavorite && (
        <span className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-background/80">
          <Heart aria-label="Favorite" className="size-4 fill-primary-text text-primary-text" />
        </span>
      )}
      <h3 className="mt-3 leading-snug font-semibold">
        {/* The link covers the whole card, but screen readers hear only the title. */}
        <Link
          to={`/movies/${movie.id}`}
          className="after:absolute after:inset-0 focus-visible:outline-none group-has-[:focus-visible]:underline"
        >
          {movie.title}
        </Link>
      </h3>
      <p className="text-sm text-muted">{movieMeta(movie)}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-3">
        <StatusBadge status={movie.status} />
        <Rating value={movie.rating} />
      </div>
    </article>
  );
}
