/** Runs when no route matched the request. */
export function handleUnknownRoute(req, res) {
  res.status(404).json({ message: `There is no route for ${req.method} ${req.originalUrl}` });
}

/**
 * Runs when a route throws. Expected errors carry a status and a message that is safe to show.
 * Anything else is a bug: log it for us and keep the details away from the user.
 */
export function handleError(error, _req, res, _next) {
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ message: "The request body is not valid JSON" });
    return;
  }

  const status = error.status ?? 500;
  if (status >= 500) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong on the server" });
    return;
  }

  res
    .status(status)
    .json({ message: error.message, ...(error.fields && { fields: error.fields }) });
}
