import { ArrowLeft, Heart, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Dust from "../components/Dust.jsx";
import Poster from "../components/Poster.jsx";
import { LoadError } from "../components/States.jsx";
import { dustLevel } from "../dust/dustTexture.js";
import { useApi } from "../hooks/useApi.js";
import { moviesApi } from "../lib/api.js";
import {
  formatDate,
  isShow,
  movieMeta,
  STATUS_LABELS,
  todayIso,
  waitingDays,
} from "../lib/movies.js";
import { buttonStyles, fieldStyles } from "../lib/ui.js";
import NotFound from "./NotFound.jsx";

export default function MovieDetails() {
  const { id } = useParams();
  const { data, error, loading, reload } = useApi((signal) => moviesApi.get(id, { signal }), id);

  if (error?.status === 404) return <NotFound what="movie" />;
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (loading)
    return (
      <p role="status" className="text-muted">
        Loading the movie
      </p>
    );
  // key: a different movie starts with fresh state.
  return <Details key={data.id} initial={data} />;
}

function Details({ initial }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [movie, setMovie] = useState(initial);
  const [notice, setNotice] = useState(state?.notice ?? null);
  const [saveError, setSaveError] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  /** Sends one change, then shows what the server saved. */
  async function save(changes, doneMessage) {
    setSaveError(null);
    try {
      setMovie(await moviesApi.update(movie.id, changes));
      setNotice(doneMessage);
    } catch (error) {
      setNotice(null);
      setSaveError(error.message);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await moviesApi.remove(movie.id);
      navigate("/movies", { replace: true });
    } catch (error) {
      setDeleting(false);
      setConfirming(false);
      setSaveError(error.message);
    }
  }

  return (
    <article>
      <Link to="/movies" className="mb-6 inline-flex items-center gap-2 text-muted hover:text-text">
        <ArrowLeft aria-hidden="true" className="size-4" />
        All movies
      </Link>

      <div className="grid gap-8 md:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:gap-12">
        <Poster movie={movie} className="w-full max-w-[280px]">
          {dustLevel(waitingDays(movie)) > 0 && (
            <Dust
              days={waitingDays(movie)}
              seed={movie.id}
              onClean={() => save({ dustedDate: todayIso() }, "Dust wiped off")}
            />
          )}
        </Poster>

        <div className="max-w-2xl">
          <h1 className="text-4xl leading-none font-semibold tracking-tight font-stretch-expanded text-balance sm:text-5xl">
            {movie.title}
          </h1>
          <p className="mt-3 text-muted">{movieMeta(movie)}</p>
          {movie.director && (
            <p className="mt-1 text-muted">
              {isShow(movie) ? "Created" : "Directed"} by {movie.director}
            </p>
          )}
          {movie.description && <p className="mt-5 leading-relaxed">{movie.description}</p>}
          {movie.savedReason && (
            <p className="mt-5 border-l-2 border-text/20 pl-4 text-muted">
              <span className="block text-sm text-text">Why you saved it</span>
              {movie.savedReason}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={movie.isFavorite}
              className={buttonStyles.quiet}
              onClick={() =>
                save(
                  { isFavorite: !movie.isFavorite },
                  movie.isFavorite ? "Removed from favorites" : "Added to favorites",
                )
              }
            >
              <Heart
                aria-hidden="true"
                className={movie.isFavorite ? "fill-primary-text text-primary-text" : ""}
              />
              {movie.isFavorite ? "Favorite" : "Add to favorites"}
            </button>
            <Link to={`/movies/${movie.id}/edit`} className={buttonStyles.quiet}>
              <Pencil aria-hidden="true" />
              Edit
            </Link>
            <button
              type="button"
              className={buttonStyles.danger}
              onClick={() => setConfirming(true)}
            >
              <Trash2 aria-hidden="true" />
              Delete
            </button>
          </div>

          <p aria-live="polite" className="mt-4 min-h-6 text-sm">
            {saveError ? (
              <span className="text-primary-text">{saveError}</span>
            ) : (
              notice && <span className="text-muted">{notice}</span>
            )}
          </p>

          <StatusSection movie={movie} onSave={save} />
          {movie.status === "WATCHED" && <RatingSection movie={movie} onSave={save} />}
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        title={`Delete ${movie.title}?`}
        confirmLabel="Delete movie"
        busy={deleting}
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      >
        Its rating and review are deleted too. This cannot be undone.
      </ConfirmDialog>
    </article>
  );
}

/** Set status, then Mark watched (the brief's workflow), with the date it was finished. */
function StatusSection({ movie, onSave }) {
  return (
    <section aria-labelledby="status-title" className="mt-6 border-t border-text/10 pt-6">
      <h2 id="status-title" className="text-lg font-semibold">
        Status
      </h2>
      <div
        role="radiogroup"
        aria-labelledby="status-title"
        className="mt-3 inline-flex rounded-md bg-surface p-1"
      >
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={movie.status === value}
            onClick={() =>
              movie.status !== value &&
              onSave({ status: value }, `Marked as ${label.toLowerCase()}`)
            }
            className={`h-9 cursor-pointer rounded px-4 text-sm font-medium transition-colors duration-150 ${movie.status === value ? "bg-text text-background" : "text-muted hover:text-text"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {movie.status === "WATCHED" && (
        <label className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          Finished on
          <input
            type="date"
            value={movie.watchedDate ?? ""}
            max={todayIso()}
            onChange={(e) =>
              onSave(
                { watchedDate: e.target.value || null },
                e.target.value ? `Finished on ${formatDate(e.target.value)}` : "Date cleared",
              )
            }
            className={`${fieldStyles} h-10 max-w-44 [color-scheme:dark]`}
          />
        </label>
      )}
    </section>
  );
}

/** Rate / review: the last step of the workflow. */
function RatingSection({ movie, onSave }) {
  const [review, setReview] = useState(movie.review ?? "");
  const changed = review.trim() !== (movie.review ?? "");
  // While you point at a score (or have chosen one), show the films you already gave it.
  const [pointed, setPointed] = useState(null);
  const { data: watched } = useApi(
    (signal) => moviesApi.list({ status: "WATCHED", sort: "title" }, { signal }),
    "rating-neighbours",
  );
  const score = pointed ?? movie.rating;
  const neighbours = (watched ?? []).filter(
    (other) => other.rating === score && other.id !== movie.id,
  );

  return (
    <section aria-labelledby="rating-title" className="mt-6 border-t border-text/10 pt-6">
      <h2 id="rating-title" className="text-lg font-semibold">
        Your rating
      </h2>
      <div role="radiogroup" aria-labelledby="rating-title" className="mt-3 flex flex-wrap gap-1.5">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((option) => {
          const selected = movie.rating === option;
          return (
            <button
              key={option}
              type="button"
              onPointerEnter={() => setPointed(option)}
              onPointerLeave={() => setPointed(null)}
              onFocus={() => setPointed(option)}
              onBlur={() => setPointed(null)}
              role="radio"
              aria-checked={selected}
              aria-label={`${option} out of 10`}
              onClick={() =>
                onSave(
                  { rating: selected ? null : option },
                  selected ? "Rating removed" : `Rated ${option} out of 10`,
                )
              }
              className={`size-10 cursor-pointer rounded-md text-sm font-semibold tabular-nums transition-colors duration-150 ${selected ? "bg-rating text-background" : movie.rating && option < movie.rating ? "bg-rating/20 text-rating" : "bg-surface text-muted hover:text-text"}`}
            >
              {option}
            </button>
          );
        })}
      </div>
      <p className="mt-3 min-h-12 text-sm text-muted">
        {score &&
          (neighbours.length > 0
            ? `You also gave ${score} to ${neighbours
                .slice(0, 4)
                .map((other) => other.title)
                .join(", ")}${neighbours.length > 4 ? ` and ${neighbours.length - 4} more` : ""}`
            : `This would be your only ${score}`)}
      </p>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSave({ review: review.trim() || null }, "Review saved");
        }}
      >
        <label htmlFor="review" className="text-lg font-semibold">
          Your review
        </label>
        <textarea
          id="review"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          rows={4}
          maxLength={5000}
          placeholder="What stayed with you?"
          className={`${fieldStyles} mt-3 h-auto py-2.5`}
        />
        <button type="submit" disabled={!changed} className={`${buttonStyles.quiet} mt-3`}>
          Save review
        </button>
      </form>
    </section>
  );
}
