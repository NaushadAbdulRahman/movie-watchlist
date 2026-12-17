import assert from "node:assert/strict";
import { test } from "node:test";
import { checkRating } from "../src/movies/rating.js";

const MESSAGE = "Rating must be a whole number from 1 to 10";

test("accepts every whole number from 1 to 10", () => {
  for (let rating = 1; rating <= 10; rating++) assert.equal(checkRating(rating), null);
});

test("accepts no rating at all", () => {
  assert.equal(checkRating(null), null);
});

test("rejects numbers outside 1 to 10", () => {
  for (const rating of [0, 11, -3, 100]) assert.equal(checkRating(rating), MESSAGE, String(rating));
});

test("rejects half points and text", () => {
  for (const rating of [7.5, "8", "", true, Number.NaN]) {
    assert.equal(checkRating(rating), MESSAGE, String(rating));
  }
});
