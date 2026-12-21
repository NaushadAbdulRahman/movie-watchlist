import express from "express";
import { handleError, handleUnknownRoute } from "./middleware/errors.js";
import { createMoviesRouter } from "./movies/movies.routes.js";
import { createMovieService } from "./movies/movies.service.js";
import { healthRouter } from "./routes/health.routes.js";
import { createStatisticsRouter } from "./statistics/statistics.routes.js";
import { createTonightRouter } from "./tonight/tonight.routes.js";

/**
 * Builds the Express app without starting it, so tests can use it without opening a port.
 * The store is passed in, so tests can use a temporary file instead of the real one.
 */
export function createApp({ store }) {
  const app = express();

  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/movies", createMoviesRouter(createMovieService(store)));
  app.use("/api/statistics", createStatisticsRouter(store));
  app.use("/api/tonight", createTonightRouter(store));

  app.use("/api", handleUnknownRoute);
  app.use(handleError);

  return app;
}
