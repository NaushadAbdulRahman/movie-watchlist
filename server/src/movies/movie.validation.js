import { HttpError } from "../httpError.js";
import { isCalendarDate, today } from "../utils/dates.js";
import { FIRST_FILM_YEAR, GENRES, STATUSES, TYPES } from "./constants.js";
import { checkRating } from "./rating.js";

/* Each check returns { value } when the input is fine, or { error } with a message. */

function text(label, max) {
  return (input) => {
    if (input === null || input === undefined) return { value: null };
    if (typeof input !== "string") return { error: `${label} must be text` };
    const value = input.trim();
    if (value.length > max) return { error: `${label} must be ${max} characters or fewer` };
    return { value: value || null };
  };
}

function wholeNumber(label, min, max) {
  return (input) => {
    if (input === null) return { value: null };
    if (!Number.isInteger(input) || input < min || input > max) {
      return { error: `${label} must be a whole number from ${min} to ${max}` };
    }
    return { value: input };
  };
}

function oneOf(label, options) {
  return (input) => {
    if (input === null) return { value: null };
    if (!options.includes(input))
      return { error: `${label} must be one of: ${options.join(", ")}` };
    return { value: input };
  };
}

const titleText = text("Title", 200);

const checks = {
  title(input) {
    const result = titleText(input);
    return result.value === null && !result.error ? { error: "Title is required" } : result;
  },
  releaseYear: (input) =>
    wholeNumber("Release year", FIRST_FILM_YEAR, new Date().getFullYear() + 5)(input),
  genre: oneOf("Genre", GENRES),
  type(input) {
    return TYPES.includes(input)
      ? { value: input }
      : { error: `Type must be one of: ${TYPES.join(", ")}` };
  },
  // For a TV show, the duration is the length of one episode.
  duration: wholeNumber("Duration", 1, 1000),
  episodes: wholeNumber("Episodes", 1, 5000),
  director: text("Director", 100),
  posterUrl(input) {
    const result = text("Poster URL", 2000)(input);
    if (result.error || result.value === null) return result;
    return /^https?:\/\/\S+$/i.test(result.value)
      ? result
      : { error: "Poster URL must start with http:// or https://" };
  },
  description: text("Description", 2000),
  status(input) {
    return STATUSES.includes(input)
      ? { value: input }
      : { error: `Status must be one of: ${STATUSES.join(", ")}` };
  },
  rating(input) {
    const error = checkRating(input);
    return error ? { error } : { value: input };
  },
  review: text("Review", 5000),
  isFavorite: (input) =>
    typeof input === "boolean" ? { value: input } : { error: "isFavorite must be true or false" },
  watchedDate(input) {
    if (input === null) return { value: null };
    if (!isCalendarDate(input))
      return { error: "Watched date must be a real date like 2026-12-17" };
    if (input > today()) return { error: "Watched date cannot be in the future" };
    return { value: input };
  },
  // Our extras, both optional.
  savedReason: text("Saved reason", 200),
  dustedDate(input) {
    if (input === null) return { value: null };
    return isCalendarDate(input) && input <= today()
      ? { value: input }
      : { error: "Dusted date must be a real date, not in the future" };
  },
};

/**
 * Checks a movie sent by the client and returns only the clean, allowed fields.
 * `partial` is for updates: then every field is optional, but each one sent must be valid.
 * Throws a 400 HttpError listing every problem at once, so a form can show them all.
 */
export function validateMovie(input, { partial = false } = {}) {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new HttpError(400, "Send the movie as a JSON object");
  }

  const fields = {};
  const errors = {};

  for (const key of Object.keys(input)) {
    if (!(key in checks)) errors[key] = `${key} is not a movie field`;
  }
  for (const [key, check] of Object.entries(checks)) {
    if (!(key in input)) {
      if (key === "title" && !partial) errors.title = "Title is required";
      continue;
    }
    const result = check(input[key]);
    if (result.error) errors[key] = result.error;
    else fields[key] = result.value;
  }

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, "Some movie details are not valid", errors);
  }
  return fields;
}
