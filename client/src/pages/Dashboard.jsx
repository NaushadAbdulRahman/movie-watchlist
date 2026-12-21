import { Link } from "react-router";
import DustHero, { findDusty } from "../components/DustHero.jsx";
import MovieGrid from "../components/MovieGrid.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { LoadError, LoadingGrid, Message } from "../components/States.jsx";
import { useApi } from "../hooks/useApi.js";
import { moviesApi } from "../lib/api.js";
import { buttonStyles } from "../lib/ui.js";

export default function Dashboard() {
  const { data, error, loading, reload } = useApi(
    (signal) =>
      Promise.all([
        moviesApi.statistics({ signal }),
        moviesApi.list({ sort: "added" }, { signal }),
      ]),
    "dashboard",
  );

  if (error) return <LoadError error={error} onRetry={reload} />;

  const [stats, movies] = data ?? [];
  const cards = stats && [
    {
      label: stats.showCount
        ? `Total: ${stats.totalMovies - stats.showCount} movies, ${stats.showCount} TV ${stats.showCount === 1 ? "show" : "shows"}`
        : "Total movies",
      value: stats.totalMovies,
    },
    { label: "Watched", value: stats.watchedCount },
    { label: "Watchlist", value: stats.watchlistCount },
    { label: "Average rating", value: stats.averageRating ?? "None yet", rating: true },
  ];

  return (
    <>
      {movies && findDusty(movies).length > 0 ? (
        <DustHero movies={movies} />
      ) : (
        <PageHeader title="Your movie collection" />
      )}

      <section aria-label="Summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(cards ?? Array.from({ length: 4 }, () => null)).map((card, i) => (
          <div key={card?.label ?? i} className="rounded-md bg-surface px-5 pt-5 pb-4">
            {card ? (
              <>
                <p
                  className={`text-4xl leading-none font-semibold tracking-tight tabular-nums font-stretch-expanded ${card.rating ? "text-rating" : ""}`}
                >
                  {card.value}
                </p>
                <p className="mt-2.5 text-sm text-muted">{card.label}</p>
              </>
            ) : (
              <div className="h-[62px] animate-pulse rounded bg-background/40 motion-reduce:animate-none" />
            )}
          </div>
        ))}
      </section>

      <section aria-labelledby="recent-title" className="mt-12">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="recent-title" className="text-xl font-semibold">
            Recently added
          </h2>
          <Link to="/movies" className="text-sm text-muted hover:text-text">
            See all movies
          </Link>
        </div>
        {loading ? (
          <LoadingGrid count={6} />
        ) : movies.length === 0 ? (
          <Message
            title="No movies yet"
            action={
              <Link to="/movies/new" className={buttonStyles.primary}>
                Add your first movie
              </Link>
            }
          >
            Your collection starts with one film.
          </Message>
        ) : (
          <MovieGrid movies={movies.slice(0, 6)} layout="row" />
        )}
      </section>
    </>
  );
}
