// Same lists as server/src/movies/constants.js. The server checks them again on every save.
export const GENRES = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Fantasy",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "Sci-fi",
  "Thriller",
];

export const STATUS_LABELS = { PLANNED: "Planned", WATCHING: "Watching", WATCHED: "Watched" };

/** 170 becomes "2 h 50 min". */
export function formatDuration(minutes) {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

/** "2026-12-18" becomes "18 Dec 2026". Read as a local date, so the day never shifts. */
export function formatDate(isoDate) {
  if (!isoDate) return null;
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Today as YYYY-MM-DD in local time (toISOString would give yesterday before 5:30 AM here). */
export function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const TYPE_LABELS = { MOVIE: "Movie", SHOW: "TV show" };
export const isShow = (movie) => movie.type === "SHOW";

/** "1995, 2 h 50 min, Crime", or "TV show, 2008, 62 episodes, 47 min each, Crime". */
export function movieMeta(movie) {
  const length = formatDuration(movie.duration);
  const parts = isShow(movie)
    ? [
        "TV show",
        movie.releaseYear,
        movie.episodes && `${movie.episodes} ${movie.episodes === 1 ? "episode" : "episodes"}`,
        length && `${length} each`,
        movie.genre,
      ]
    : [movie.releaseYear, length, movie.genre];
  return parts.filter(Boolean).join(", ");
}

/** Days a film has been waiting: since it was added, or since its dust was last wiped off. */
export function waitingDays(movie) {
  if (movie.status !== "PLANNED") return 0;
  const since = movie.dustedDate ?? movie.addedDate;
  const midnight = (iso) => {
    const [year, month, day] = iso.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.max(0, Math.round((midnight(todayIso()) - midnight(since)) / 86_400_000));
}
