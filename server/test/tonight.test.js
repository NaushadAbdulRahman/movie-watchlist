import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";
import { pickForTonight } from "../src/tonight/tonight.service.js";
import { makeTestApp } from "./helpers.js";

const film = (title, duration, addedDate, fields) => ({
  title,
  duration,
  addedDate,
  genre: "Drama",
  status: "PLANNED",
  watchedDate: null,
  ...fields,
});
const TODAY = "2026-12-21";
const titles = (result) => result.picks.map((pick) => pick.movie.title);

test("offers only films that fit the time, longest waiting first", () => {
  const result = pickForTonight(
    [
      film("Too long", 200, "2026-01-01"),
      film("New", 100, "2026-12-20"),
      film("Old", 90, "2026-06-01"),
      film("No duration", null, "2026-01-01"),
    ],
    120,
    TODAY,
  );

  assert.deepEqual(titles(result), ["Old", "New"]);
  assert.equal(result.picks[1].waitingDays, 1);
  assert.equal(result.waitingCount, 3);
});

test("a change of genre beats a film that waited only a little longer", () => {
  const result = pickForTonight(
    [
      film("Seen", 100, "2026-01-01", {
        status: "WATCHED",
        watchedDate: "2026-12-01",
        genre: "Crime",
      }),
      film("Same genre", 100, "2026-12-01", { genre: "Crime" }),
      film("A change", 100, "2026-12-06", { genre: "Comedy" }),
    ],
    120,
    TODAY,
  );

  assert.deepEqual(titles(result), ["A change", "Same genre"]);
});

test("GET /api/tonight answers, and rejects a time that makes no sense", async () => {
  const { app } = await makeTestApp([film("Old", 90, "2026-06-01")]);

  const good = await request(app).get("/api/tonight?minutes=120");
  assert.equal(good.status, 200);
  assert.equal(good.body.picks.length, 1);
  for (const query of ["", "?minutes=abc", "?minutes=0", "?minutes=90.5"]) {
    assert.equal((await request(app).get(`/api/tonight${query}`)).status, 400, query);
  }
});
