import { HttpError } from "../httpError.js";
import { GENRES, STATUSES, typeOf, TYPES } from "./constants.js";

const SORTS = {
  added: (a, b) => b.addedDate.localeCompare(a.addedDate),
  title: (a, b) => a.title.localeCompare(b.title),
  year: (a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0),
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
};

/** Turns the address query (?search=heat&genre=Crime) into checked filters. */
export function parseMovieQuery(query) {
  const { search, type, genre, year, status, rating, favorite, sort = "added" } = query;
  const errors = {};

  if (type !== undefined && !TYPES.includes(type)) {
    errors.type = `Type must be one of: ${TYPES.join(", ")}`;
  }
  if (genre !== undefined && !GENRES.includes(genre)) errors.genre = "Unknown genre";
  if (status !== undefined && !STATUSES.includes(status)) {
    errors.status = `Status must be one of: ${STATUSES.join(", ")}`;
  }
  if (year !== undefined && !/^\d{4}$/.test(year)) errors.year = "Year must have 4 digits";
  if (rating !== undefined && !/^([1-9]|10)$/.test(rating)) {
    errors.rating = "Rating must be a whole number from 1 to 10";
  }
  if (favorite !== undefined && favorite !== "true" && favorite !== "false") {
    errors.favorite = "Favorite must be true or false";
  }
  if (!(sort in SORTS)) errors.sort = `Sort must be one of: ${Object.keys(SORTS).join(", ")}`;

  if (Object.keys(errors).length > 0)
    throw new HttpError(400, "Some filters are not valid", errors);

  return {
    search: typeof search === "string" ? search.trim().toLowerCase() : "",
    type,
    genre,
    year: year && Number(year),
    status,
    minRating: rating && Number(rating),
    favorite: favorite && favorite === "true",
    sort,
  };
}

export function applyMovieQuery(movies, filters) {
  return movies
    .filter(
      (movie) =>
        (!filters.search || movie.title.toLowerCase().includes(filters.search)) &&
        (!filters.type || typeOf(movie) === filters.type) &&
        (!filters.genre || movie.genre === filters.genre) &&
        (!filters.year || movie.releaseYear === filters.year) &&
        (!filters.status || movie.status === filters.status) &&
        (!filters.minRating || (movie.rating ?? 0) >= filters.minRating) &&
        (filters.favorite === undefined || movie.isFavorite === filters.favorite),
    )
    .sort(SORTS[filters.sort]);
}
