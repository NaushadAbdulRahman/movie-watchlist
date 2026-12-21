import { Router } from "express";
import { HttpError } from "../httpError.js";
import { pickForTonight } from "./tonight.service.js";

export function createTonightRouter(store) {
  const router = Router();

  router.get("/", async (req, res) => {
    const minutes = Number(req.query.minutes);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1000) {
      throw new HttpError(400, "Send the time you have in whole minutes, from 1 to 1000");
    }
    res.json(pickForTonight(await store.readAll(), minutes));
  });

  return router;
}
