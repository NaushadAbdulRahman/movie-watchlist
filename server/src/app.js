import express from "express";
import { handleError, handleUnknownRoute } from "./middleware/errors.js";
import { healthRouter } from "./routes/health.routes.js";

/**
 * Builds the Express app without starting it, so tests can use it without opening a port.
 */
export function createApp() {
  const app = express();

  app.use(express.json());

  app.use("/api/health", healthRouter);

  app.use("/api", handleUnknownRoute);
  app.use(handleError);

  return app;
}
