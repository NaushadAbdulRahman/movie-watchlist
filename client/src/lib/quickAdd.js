import { GENRES } from "./movies.js";

const YEAR = /(?:^|\s)\(?((?:18|19|20)\d{2})\)?(?=\s|,|$)/g;
const HOURS = /(?:^|\s)(\d)\s?h(?:\s?(\d{1,2})\s?(?:m|min)?)?(?=\s|,|$)/i;
const MINUTES = /(?:^|\s)(\d{2,3})\s?(?:m|min|mins|minutes)(?=\s|,|$)/i;

/**
 * Reads one line such as "Heat 1995 crime 170m by Michael Mann" into movie fields.
 * It takes out the parts it recognises. Whatever is left is the title.
 */
export function parseQuickAdd(line) {
  // "by" names a director only after other details, so "Stand by Me" keeps its title.
  const director = line.trim().match(/\s(?:by|directed by)\s+([^\d,]+)$/i);
  const before = director && line.trim().slice(0, director.index);
  if (director && parseQuickAdd(before).title !== before.replace(/\s+/g, " ")) {
    return { ...parseQuickAdd(before), director: director[1].trim() };
  }

  let rest = line.trim();
  const movie = {};
  const takeOut = (match) => {
    rest = `${rest.slice(0, match.index)} ${rest.slice(match.index + match[0].length)}`;
  };

  const hours = rest.match(HOURS);
  const minutes = hours ? null : rest.match(MINUTES);
  if (hours) movie.duration = Number(hours[1]) * 60 + Number(hours[2] ?? 0);
  if (minutes) movie.duration = Number(minutes[1]);
  if (hours ?? minutes) takeOut(hours ?? minutes);

  // The LAST year counts, never the first word ("1917 2019"), and not a year far ahead ("2049").
  const newest = new Date().getFullYear() + 5;
  const year = [...rest.matchAll(YEAR)]
    .filter((match) => match.index > 0 && Number(match[1]) <= newest)
    .at(-1);
  if (year) {
    movie.releaseYear = Number(year[1]);
    takeOut(year);
  }

  // Only a genre at the end of what is left, so "Comedy of Power" keeps its title.
  const trimmed = rest.replace(/[\s,]+$/, "");
  const genre = GENRES.find((name) => trimmed.toLowerCase().endsWith(` ${name.toLowerCase()}`));
  if (genre) {
    movie.genre = genre;
    rest = trimmed.slice(0, -genre.length);
  }

  movie.title = rest.replace(/\s+/g, " ").replace(/^[\s,]+|[\s,]+$/g, "");
  return movie;
}
