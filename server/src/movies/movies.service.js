import { randomUUID } from "node:crypto";
import { HttpError, notFound } from "../httpError.js";
import { today } from "../utils/dates.js";
import { typeOf } from "./constants.js";
import { applyMovieQuery, parseMovieQuery } from "./movie.query.js";
import { validateMovie } from "./movie.validation.js";

const EMPTY_MOVIE = {
  type: "MOVIE",
  episodes: null,
  releaseYear: null,
  genre: null,
  duration: null,
  director: null,
  posterUrl: null,
  description: null,
  status: "PLANNED",
  rating: null,
  review: null,
  isFavorite: false,
  watchedDate: null,
  savedReason: null,
  dustedDate: null,
};

/**
 * Keeps the watched date in step with the status:
 * - marked as WATCHED without a date: today is filled in (it can be cleared later)
 * - no longer WATCHED: the date is removed
 * - a date with any other status is a mistake
 */
function settleWatchedDate(movie, changes) {
  if (movie.status !== "WATCHED") {
    if (changes.watchedDate) {
      throw new HttpError(400, "Some movie details are not valid", {
        watchedDate: "Only a watched movie can have a watched date",
      });
    }
    return { ...movie, watchedDate: null };
  }
  if (changes.status === "WATCHED" && !("watchedDate" in changes) && !movie.watchedDate) {
    return { ...movie, watchedDate: today() };
  }
  return movie;
}

/** Only a TV show has episodes. Turning a show into a movie removes them. */
function settleEpisodes(movie, changes) {
  if (typeOf(movie) === "SHOW") return movie;
  if (changes.episodes) {
    throw new HttpError(400, "Some movie details are not valid", {
      episodes: "Only a TV show can have episodes",
    });
  }
  return { ...movie, episodes: null };
}

const settle = (movie, changes) => settleEpisodes(settleWatchedDate(movie, changes), changes);

export function createMovieService(store) {
  const findIndex = (movies, id) => {
    const index = movies.findIndex((movie) => movie.id === id);
    if (index === -1) throw notFound("Movie");
    return index;
  };

  return {
    async list(query) {
      const filters = parseMovieQuery(query);
      return applyMovieQuery(await store.readAll(), filters);
    },

    async get(id) {
      const movies = await store.readAll();
      return movies[findIndex(movies, id)];
    },

    async create(input) {
      const changes = validateMovie(input);
      const movie = settle(
        { id: randomUUID(), ...EMPTY_MOVIE, ...changes, addedDate: today() },
        changes,
      );
      await store.update((movies) => movies.push(movie));
      return movie;
    },

    update(id, input) {
      const changes = validateMovie(input, { partial: true });
      return store.update((movies) => {
        const index = findIndex(movies, id);
        movies[index] = settle({ ...movies[index], ...changes }, changes);
        return movies[index];
      });
    },

    remove(id) {
      return store.update((movies) => {
        movies.splice(findIndex(movies, id), 1);
      });
    },
  };
}
