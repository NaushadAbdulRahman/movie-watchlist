import { daysBetween, today } from "../utils/dates.js";

// A film in a different genre from the last one watched counts as if it had waited 20 days longer.
const CHANGE_BONUS = 20;

/**
 * Ranks the watchlist films that fit into the time available, best pick first.
 * Score = days waiting + a bonus for a change of genre. Simple on purpose, so the app can explain it.
 */
export function pickForTonight(movies, minutes, date = today()) {
  const lastWatched = movies
    .filter((movie) => movie.status === "WATCHED" && movie.watchedDate)
    .sort((a, b) => b.watchedDate.localeCompare(a.watchedDate))[0];
  const lastGenre = lastWatched?.genre ?? null;

  const waiting = movies.filter((movie) => movie.status !== "WATCHED" && movie.duration);
  const picks = waiting
    .filter((movie) => movie.duration <= minutes)
    .map((movie) => ({
      movie,
      waitingDays: daysBetween(movie.addedDate, date),
      isChange: Boolean(lastGenre && movie.genre && movie.genre !== lastGenre),
    }))
    .sort((a, b) => score(b) - score(a));

  return { minutes, waitingCount: waiting.length, lastGenre, picks };
}

const score = (pick) => pick.waitingDays + (pick.isChange ? CHANGE_BONUS : 0);
