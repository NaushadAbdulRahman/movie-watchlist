import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import request from "supertest";
import { calculateStatistics } from "../src/statistics/statistics.service.js";
import { makeTestApp } from "./helpers.js";

const movie = (fields) => ({
  genre: null,
  duration: null,
  rating: null,
  isFavorite: false,
  watchedDate: null,
  ...fields,
});

test("counts, average and watch time", () => {
  const stats = calculateStatistics(
    [
      movie({
        status: "WATCHED",
        genre: "Crime",
        duration: 170,
        rating: 9,
        watchedDate: "2026-12-01",
        isFavorite: true,
      }),
      movie({
        status: "WATCHED",
        genre: "Crime",
        duration: null,
        rating: 6,
        watchedDate: "2026-11-15",
      }),
      movie({ status: "WATCHING", genre: "Sci-fi", duration: 116 }),
      movie({ status: "PLANNED" }),
    ],
    new Date(2026, 11, 17),
  );

  assert.equal(stats.totalMovies, 4);
  assert.equal(stats.watchedCount, 2);
  assert.equal(stats.watchlistCount, 2);
  assert.equal(stats.watchingCount, 1);
  assert.equal(stats.plannedCount, 1);
  assert.equal(stats.favoriteCount, 1);
  assert.equal(stats.averageRating, 7.5);
  assert.equal(stats.totalWatchMinutes, 170);
  assert.equal(stats.watchedWithoutDuration, 1);
  assert.deepEqual(stats.genreDistribution, [
    { genre: "Crime", count: 2, watched: 2, waiting: 0 },
    { genre: "No genre", count: 1, watched: 0, waiting: 1 },
    { genre: "Sci-fi", count: 1, watched: 0, waiting: 1 },
  ]);
});

test("viewing activity covers the last 12 months, including empty ones", () => {
  const stats = calculateStatistics(
    [
      movie({ status: "WATCHED", watchedDate: "2026-12-01" }),
      movie({ status: "WATCHED", watchedDate: "2025-01-01" }),
    ],
    new Date(2026, 11, 17),
  );

  assert.equal(stats.viewingActivity.length, 12);
  assert.deepEqual(stats.viewingActivity[0], { month: "2026-01", count: 0 });
  assert.deepEqual(stats.viewingActivity[11], { month: "2026-12", count: 1 });
});

test("an empty collection gives zeros, not errors", () => {
  const stats = calculateStatistics([]);
  assert.equal(stats.totalMovies, 0);
  assert.equal(stats.averageRating, null);
});

test("GET /api/statistics matches the sample films", async () => {
  const seed = JSON.parse(await readFile(new URL("../data/seed.json", import.meta.url), "utf8"));
  const { app } = await makeTestApp(seed);
  const response = await request(app).get("/api/statistics");

  assert.equal(response.status, 200);
  assert.equal(response.body.totalMovies, 29);
  assert.equal(response.body.watchedCount, 18);
  assert.equal(response.body.watchlistCount, 11);
  assert.equal(response.body.averageRating, 8.3);
});

test("a TV show counts all its episodes in the watch time", () => {
  const stats = calculateStatistics([
    movie({ status: "WATCHED", type: "SHOW", duration: 65, episodes: 5 }),
    movie({ status: "WATCHED", duration: 100 }),
  ]);
  assert.equal(stats.totalWatchMinutes, 425);
  assert.equal(stats.showCount, 1);
});
