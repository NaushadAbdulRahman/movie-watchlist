import { Search, X } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Link, useSearchParams } from "react-router";
import MovieGrid from "../components/MovieGrid.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { LoadError, LoadingGrid, Message } from "../components/States.jsx";
import { useApi } from "../hooks/useApi.js";
import { moviesApi } from "../lib/api.js";
import { GENRES, STATUS_LABELS } from "../lib/movies.js";
import { buttonStyles, fieldStyles } from "../lib/ui.js";

const FILTER_KEYS = ["search", "type", "genre", "year", "status", "rating", "sort"];

export default function AllMovies() {
  // Filters live in the address (?genre=Crime), so Back, refresh and shared links keep them.
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, params.get(key) ?? ""]));
  // Typing stays smooth: the list catches up with the search box a moment later.
  const query = useDeferredValue(new URLSearchParams(filters).toString());

  const {
    data: movies,
    error,
    loading,
    reload,
  } = useApi(
    (signal) => moviesApi.list(Object.fromEntries(new URLSearchParams(query)), { signal }),
    query,
  );

  function setFilter(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "search" });
  }

  const hasFilters = FILTER_KEYS.some((key) => key !== "sort" && filters[key]);

  return (
    <>
      <PageHeader title="All movies" description="Search your collection, or narrow it down" />

      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-[1.5fr_repeat(5,1fr)_1.25fr]"
      >
        <label className="relative col-span-2 lg:col-span-3 xl:col-span-1">
          <span className="sr-only">Search by title</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 size-5 text-muted"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilter("search", e.target.value)}
            placeholder="Search by title"
            className={`${fieldStyles} pl-10`}
          />
        </label>
        <Select
          label="Type"
          value={filters.type}
          onChange={(v) => setFilter("type", v)}
          options={[
            ["MOVIE", "Movies"],
            ["SHOW", "TV shows"],
          ]}
          all="Any type"
        />
        <Select
          label="Genre"
          value={filters.genre}
          onChange={(v) => setFilter("genre", v)}
          options={GENRES.map((g) => [g, g])}
          all="All genres"
        />
        <YearFilter value={filters.year} onChange={(v) => setFilter("year", v)} />
        <Select
          label="Status"
          value={filters.status}
          onChange={(v) => setFilter("status", v)}
          options={Object.entries(STATUS_LABELS)}
          all="Any status"
        />
        <Select
          label="Minimum rating"
          value={filters.rating}
          onChange={(v) => setFilter("rating", v)}
          options={[10, 9, 8, 7, 6, 5].map((n) => [
            String(n),
            n === 10 ? "10 only" : `${n} or more`,
          ])}
          all="Any rating"
        />
        <Select
          label="Sort by"
          value={filters.sort}
          onChange={(v) => setFilter("sort", v)}
          options={[
            ["title", "Title A to Z"],
            ["year", "Newest film"],
            ["rating", "Highest rated"],
          ]}
          all="Recently added"
        />
      </form>

      {loading && !movies ? (
        <LoadingGrid />
      ) : error ? (
        <LoadError error={error} onRetry={reload} />
      ) : movies.length === 0 ? (
        hasFilters ? (
          <Message
            title="No movies match"
            action={
              <button type="button" className={buttonStyles.quiet} onClick={() => setParams({})}>
                <X aria-hidden="true" />
                Clear filters
              </button>
            }
          >
            Try fewer filters or a shorter search.
          </Message>
        ) : (
          <Message
            title="Your collection is empty"
            action={
              <Link to="/movies/new" className={buttonStyles.primary}>
                Add your first movie
              </Link>
            }
          >
            Add a film you have watched or want to watch.
          </Message>
        )
      ) : (
        <>
          <p className="mb-5 text-sm text-muted" aria-live="polite">
            {movies.length} {countLabel(filters.type, movies.length)}
          </p>
          <MovieGrid movies={movies} />
        </>
      )}
    </>
  );
}

function Select({ label, value, onChange, options, all }) {
  return (
    <label>
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${fieldStyles} cursor-pointer`}
      >
        <option value="">{all}</option>
        {options.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Keeps what you type, but only filters once the year has 4 digits (or is cleared). */
function YearFilter({ value, onChange }) {
  const [text, setText] = useState(value);
  // When the filter changes from outside (for example "Clear filters"), show the new value.
  const [shown, setShown] = useState(value);
  if (value !== shown) {
    setShown(value);
    setText(value);
  }
  return (
    <label>
      <span className="sr-only">Release year</span>
      <input
        type="text"
        inputMode="numeric"
        maxLength={4}
        value={text}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "");
          setText(digits);
          if (digits.length === 4 || digits.length === 0) onChange(digits);
        }}
        placeholder="Any year"
        className={fieldStyles}
      />
    </label>
  );
}

function countLabel(type, count) {
  const [one, many] = { MOVIE: ["movie", "movies"], SHOW: ["TV show", "TV shows"] }[type] ?? [
    "title",
    "titles",
  ];
  return count === 1 ? one : many;
}
