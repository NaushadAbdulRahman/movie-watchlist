const UNREACHABLE = "The server cannot be reached. Check that it is running, then try again.";

/** A failed request, with a message that is safe to show on screen. */
export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    // For invalid input: one message per field, for example { title: "Title is required" }
    this.fields = fields ?? {};
  }
}

const isCancelled = (error) => error.name === "AbortError";

/**
 * Sends a request to our API and returns the JSON answer.
 * Every failure becomes an ApiError, so all pages can handle problems the same way.
 */
export async function request(path, options) {
  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch (error) {
    throw isCancelled(error) ? error : new ApiError(UNREACHABLE);
  }

  const body = await response.json().catch((error) => {
    if (isCancelled(error)) throw error;
    return null;
  });

  if (!response.ok) {
    // When Express is off, Vite answers for it without JSON, so there is no message to show.
    throw new ApiError(body?.message ?? UNREACHABLE, response.status, body?.fields);
  }
  return body;
}

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/** One function per route in the brief. */
export const moviesApi = {
  list: (filters = {}, options) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    return request(`/movies${query.size ? `?${query}` : ""}`, options);
  },
  get: (id, options) => request(`/movies/${encodeURIComponent(id)}`, options),
  create: (movie) => request("/movies", json("POST", movie)),
  update: (id, changes) => request(`/movies/${encodeURIComponent(id)}`, json("PUT", changes)),
  remove: (id) => request(`/movies/${encodeURIComponent(id)}`, { method: "DELETE" }),
  statistics: (options) => request("/statistics", options),
  tonight: (minutes, options) => request(`/tonight?minutes=${minutes}`, options),
};
