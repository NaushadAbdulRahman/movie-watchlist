import { typeOf } from "../movies/constants.js";
import { today } from "../utils/dates.js";

const round1 = (n) => Math.round(n * 10) / 10;

/** The last 12 months as YYYY-MM, oldest first, ending with this month. */
function lastTwelveMonths(now) {
  const [year, month] = today(now).split("-").map(Number);
  return Array.from({ length: 12 }, (_, i) => {
    const date = new Date(year, month - 12 + i, 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  });
}

/** Everything the Dashboard and Statistics pages need, worked out from the stored movies. */
export function calculateStatistics(movies, now = new Date()) {
  const watched = movies.filter((movie) => movie.status === "WATCHED");
  const rated = movies.filter((movie) => movie.rating !== null);

  // Watched and waiting are counted apart, to compare what is saved with what is really watched.
  const genres = new Map();
  for (const movie of movies) {
    const genre = movie.genre ?? "No genre";
    const row = genres.get(genre) ?? { genre, count: 0, watched: 0, waiting: 0 };
    row.count += 1;
    row[movie.status === "WATCHED" ? "watched" : "waiting"] += 1;
    genres.set(genre, row);
  }

  const months = lastTwelveMonths(now);
  const watchedPerMonth = new Map(months.map((month) => [month, 0]));
  for (const movie of watched) {
    const month = movie.watchedDate?.slice(0, 7);
    if (watchedPerMonth.has(month)) watchedPerMonth.set(month, watchedPerMonth.get(month) + 1);
  }

  return {
    totalMovies: movies.length,
    showCount: movies.filter((movie) => typeOf(movie) === "SHOW").length,
    watchedCount: watched.length,
    watchingCount: movies.filter((movie) => movie.status === "WATCHING").length,
    plannedCount: movies.filter((movie) => movie.status === "PLANNED").length,
    watchlistCount: movies.length - watched.length,
    favoriteCount: movies.filter((movie) => movie.isFavorite).length,
    averageRating: rated.length
      ? round1(rated.reduce((sum, movie) => sum + movie.rating, 0) / rated.length)
      : null,
    totalWatchMinutes: watched.reduce(
      (sum, movie) => sum + (movie.duration ?? 0) * (movie.episodes ?? 1),
      0,
    ),
    watchedWithoutDuration: watched.filter((movie) => movie.duration === null).length,
    genreDistribution: [...genres.values()].sort(
      (a, b) => b.count - a.count || a.genre.localeCompare(b.genre),
    ),
    viewingActivity: [...watchedPerMonth].map(([month, count]) => ({ month, count })),
  };
}
