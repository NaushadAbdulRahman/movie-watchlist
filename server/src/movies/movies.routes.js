import { Router } from "express";

/** The five movie routes from the brief. Express 5 passes errors from async handlers on for us. */
export function createMoviesRouter(movies) {
  const router = Router();

  router.get("/", async (req, res) => {
    res.json(await movies.list(req.query));
  });

  router.get("/:id", async (req, res) => {
    res.json(await movies.get(req.params.id));
  });

  router.post("/", async (req, res) => {
    res.status(201).json(await movies.create(req.body));
  });

  router.put("/:id", async (req, res) => {
    res.json(await movies.update(req.params.id, req.body));
  });

  router.delete("/:id", async (req, res) => {
    await movies.remove(req.params.id);
    res.status(204).end();
  });

  return router;
}
