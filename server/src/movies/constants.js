export const STATUSES = ["PLANNED", "WATCHING", "WATCHED"];

// Movies saved before TV shows existed have no type, so they count as MOVIE.
export const TYPES = ["MOVIE", "SHOW"];
export const typeOf = (movie) => movie.type ?? "MOVIE";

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

export const FIRST_FILM_YEAR = 1888;
