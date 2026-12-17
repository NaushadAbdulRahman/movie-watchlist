/**
 * Checks a personal rating. No rating (null) is allowed.
 * Returns null when the value is fine, or an error message when it is not.
 */
export function checkRating(value) {
  if (value === null) return null;
  if (!Number.isInteger(value) || value < 1 || value > 10) {
    return "Rating must be a whole number from 1 to 10";
  }
  return null;
}
