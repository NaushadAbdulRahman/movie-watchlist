import assert from "node:assert/strict";
import { describe, test } from "node:test";
import request from "supertest";
import { today } from "../src/utils/dates.js";
import { makeTestApp } from "./helpers.js";

const { app } = await makeTestApp();
const api = () => request(app);

const create = (movie) => api().post("/api/movies").send(movie);

describe("POST /api/movies", () => {
  test("creates a movie with defaults and today's added date", async () => {
    const response = await create({ title: "  Heat ", releaseYear: 1995, genre: "Crime" });

    assert.equal(response.status, 201);
    assert.match(response.body.id, /^[0-9a-f-]{36}$/);
    assert.equal(response.body.title, "Heat");
    assert.equal(response.body.status, "PLANNED");
    assert.equal(response.body.isFavorite, false);
    assert.equal(response.body.rating, null);
    assert.equal(response.body.addedDate, today());
  });

  test("rejects a missing title", async () => {
    const response = await create({ genre: "Crime" });

    assert.equal(response.status, 400);
    assert.equal(response.body.fields.title, "Title is required");
  });

  test("rejects a blank title", async () => {
    const response = await create({ title: "   " });
    assert.equal(response.body.fields.title, "Title is required");
  });

  test("rejects an invalid status", async () => {
    const response = await create({ title: "Heat", status: "DONE" });

    assert.equal(response.status, 400);
    assert.match(response.body.fields.status, /PLANNED, WATCHING, WATCHED/);
  });

  test("rejects an invalid rating", async () => {
    const response = await create({ title: "Heat", rating: 11 });

    assert.equal(response.status, 400);
    assert.equal(response.body.fields.rating, "Rating must be a whole number from 1 to 10");
  });

  test("lists every problem at once", async () => {
    const response = await create({
      releaseYear: 1700,
      genre: "Cartoon",
      duration: -5,
      colour: "red",
    });

    assert.deepEqual(Object.keys(response.body.fields).sort(), [
      "colour",
      "duration",
      "genre",
      "releaseYear",
      "title",
    ]);
  });

  test("ignores an id or added date sent by the client", async () => {
    const response = await create({ title: "Heat", id: "mine", addedDate: "2000-01-01" });

    assert.equal(response.status, 400);
    assert.ok(response.body.fields.id);
    assert.ok(response.body.fields.addedDate);
  });

  test("fills in today when created as watched without a date", async () => {
    const response = await create({ title: "Heat", status: "WATCHED" });
    assert.equal(response.body.watchedDate, today());
  });

  test("keeps the date empty when the client clears it on purpose", async () => {
    const response = await create({ title: "Heat", status: "WATCHED", watchedDate: null });
    assert.equal(response.body.watchedDate, null);
  });

  test("rejects a watched date on a planned movie", async () => {
    const response = await create({ title: "Heat", watchedDate: "2026-01-01" });
    assert.equal(response.status, 400);
  });

  test("rejects an impossible or future date", async () => {
    for (const watchedDate of ["2026-02-30", "17/12/2026", "2999-01-01"]) {
      const response = await create({ title: "Heat", status: "WATCHED", watchedDate });
      assert.equal(response.status, 400, watchedDate);
    }
  });

  test("rejects a body that is not valid JSON", async () => {
    const response = await api()
      .post("/api/movies")
      .set("Content-Type", "application/json")
      .send('{"title": "Heat"');

    assert.equal(response.status, 400);
    assert.equal(response.body.message, "The request body is not valid JSON");
  });
});

describe("GET, PUT and DELETE /api/movies/:id", () => {
  test("reads one movie", async () => {
    const { body: movie } = await create({ title: "Arrival" });
    const response = await api().get(`/api/movies/${movie.id}`);

    assert.equal(response.status, 200);
    assert.equal(response.body.title, "Arrival");
  });

  test("a missing movie gets a clear 404", async () => {
    const response = await api().get("/api/movies/no-such-id");

    assert.equal(response.status, 404);
    assert.equal(response.body.message, "Movie was not found");
  });

  test("updates only the fields sent", async () => {
    const { body: movie } = await create({ title: "Arrival", genre: "Sci-fi" });
    const response = await api().put(`/api/movies/${movie.id}`).send({ isFavorite: true });

    assert.equal(response.status, 200);
    assert.equal(response.body.isFavorite, true);
    assert.equal(response.body.genre, "Sci-fi");
    assert.equal(response.body.addedDate, movie.addedDate);
  });

  test("marking as watched fills in today, moving back clears it", async () => {
    const { body: movie } = await create({ title: "Arrival" });

    const watched = await api()
      .put(`/api/movies/${movie.id}`)
      .send({ status: "WATCHED", rating: 8 });
    assert.equal(watched.body.watchedDate, today());

    const back = await api().put(`/api/movies/${movie.id}`).send({ status: "PLANNED" });
    assert.equal(back.body.watchedDate, null);
  });

  test("rejects invalid changes and keeps the movie as it was", async () => {
    const { body: movie } = await create({ title: "Arrival" });
    const response = await api().put(`/api/movies/${movie.id}`).send({ title: "", rating: 0 });

    assert.equal(response.status, 400);
    const unchanged = await api().get(`/api/movies/${movie.id}`);
    assert.equal(unchanged.body.title, "Arrival");
  });

  test("updating a missing movie gets a 404", async () => {
    const response = await api().put("/api/movies/no-such-id").send({ rating: 5 });
    assert.equal(response.status, 404);
  });

  test("deletes a movie", async () => {
    const { body: movie } = await create({ title: "Arrival" });

    assert.equal((await api().delete(`/api/movies/${movie.id}`)).status, 204);
    assert.equal((await api().get(`/api/movies/${movie.id}`)).status, 404);
    assert.equal((await api().delete(`/api/movies/${movie.id}`)).status, 404);
  });
});

describe("GET /api/movies with search and filters", async () => {
  const { app: filterApp } = await makeTestApp();
  const list = (query) => request(filterApp).get("/api/movies").query(query);
  for (const movie of [
    {
      title: "Heat",
      releaseYear: 1995,
      genre: "Crime",
      status: "WATCHED",
      rating: 9,
      isFavorite: true,
    },
    { title: "Heathers", releaseYear: 1989, genre: "Comedy", status: "WATCHED", rating: 6 },
    { title: "Arrival", releaseYear: 2016, genre: "Sci-fi", status: "PLANNED" },
  ]) {
    await request(filterApp).post("/api/movies").send(movie);
  }
  const titles = (response) => response.body.map((movie) => movie.title).sort();

  test("search finds titles, ignoring capitals", async () => {
    assert.deepEqual(titles(await list({ search: "HEAT" })), ["Heat", "Heathers"]);
  });

  test("filters by genre, year, status and minimum rating", async () => {
    assert.deepEqual(titles(await list({ genre: "Crime" })), ["Heat"]);
    assert.deepEqual(titles(await list({ year: "2016" })), ["Arrival"]);
    assert.deepEqual(titles(await list({ status: "PLANNED" })), ["Arrival"]);
    assert.deepEqual(titles(await list({ rating: "7" })), ["Heat"]);
    assert.deepEqual(titles(await list({ favorite: "true" })), ["Heat"]);
  });

  test("filters can be combined", async () => {
    assert.deepEqual(titles(await list({ search: "hea", status: "WATCHED", rating: "8" })), [
      "Heat",
    ]);
  });

  test("sorts by title", async () => {
    const response = await list({ sort: "title" });
    assert.deepEqual(
      response.body.map((movie) => movie.title),
      ["Arrival", "Heat", "Heathers"],
    );
  });

  test("rejects unknown filter values", async () => {
    const response = await list({ status: "DONE", rating: "11", sort: "colour" });

    assert.equal(response.status, 400);
    assert.deepEqual(Object.keys(response.body.fields).sort(), ["rating", "sort", "status"]);
  });
});

describe("TV shows", async () => {
  const { app: showApp } = await makeTestApp([
    { id: "old", title: "Saved before shows existed", addedDate: "2026-01-01" },
  ]);
  const send = (movie) => request(showApp).post("/api/movies").send(movie);

  test("a title without a type is a movie", async () => {
    assert.equal((await send({ title: "Heat" })).body.type, "MOVIE");
  });

  test("a show keeps its episodes, and a movie cannot have any", async () => {
    const show = await send({ title: "Fleabag", type: "SHOW", episodes: 12, duration: 27 });
    assert.equal(show.status, 201);
    assert.equal(show.body.episodes, 12);

    const movie = await send({ title: "Heat", episodes: 3 });
    assert.equal(movie.body.fields.episodes, "Only a TV show can have episodes");

    const changed = await request(showApp)
      .put(`/api/movies/${show.body.id}`)
      .send({ type: "MOVIE" });
    assert.equal(changed.body.episodes, null);
  });

  test("rejects an unknown type", async () => {
    assert.ok((await send({ title: "Heat", type: "SONG" })).body.fields.type);
  });

  test("filters by type, and older records count as movies", async () => {
    await send({ title: "Chernobyl", type: "SHOW" });
    const titles = async (type) =>
      (await request(showApp).get(`/api/movies?type=${type}`)).body.map((item) => item.title);

    assert.deepEqual(await titles("SHOW"), ["Chernobyl"]);
    assert.ok((await titles("MOVIE")).includes("Saved before shows existed"));
  });
});
