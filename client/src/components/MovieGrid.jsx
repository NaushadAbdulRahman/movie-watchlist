import MovieCard from "./MovieCard.jsx";

const LAYOUTS = {
  // Fills the width with as many posters as fit.
  wide: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6",
  // Exactly one row of 6 on large screens, for short lists such as "Recently added".
  row: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
};

export default function MovieGrid({ movies, layout = "wide" }) {
  return (
    <ul className={`grid gap-x-4 gap-y-8 ${LAYOUTS[layout]}`}>
      {movies.map((movie) => (
        <li key={movie.id}>
          <MovieCard movie={movie} />
        </li>
      ))}
    </ul>
  );
}
