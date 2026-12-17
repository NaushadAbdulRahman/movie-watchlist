import { Router } from "express";
import { calculateStatistics } from "./statistics.service.js";

export function createStatisticsRouter(store) {
  const router = Router();

  router.get("/", async (_req, res) => {
    res.json(calculateStatistics(await store.readAll()));
  });

  return router;
}
