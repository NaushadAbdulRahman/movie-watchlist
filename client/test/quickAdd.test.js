import assert from "node:assert/strict";
import { test } from "node:test";
import { parseQuickAdd } from "../src/lib/quickAdd.js";

const cases = {
  "Heat 1995 crime 170m by Michael Mann": {
    title: "Heat",
    releaseYear: 1995,
    genre: "Crime",
    duration: 170,
    director: "Michael Mann",
  },
  "Heat (1995), crime, 2h 50m": { title: "Heat", releaseYear: 1995, genre: "Crime", duration: 170 },
  "1917 2019": { title: "1917", releaseYear: 2019 },
  "2001: A Space Odyssey 1968 sci-fi": {
    title: "2001: A Space Odyssey",
    releaseYear: 1968,
    genre: "Sci-fi",
  },
  "Comedy of Power 2006": { title: "Comedy of Power", releaseYear: 2006 },
  "Stand by Me": { title: "Stand by Me" },
  "Blade Runner 2049": { title: "Blade Runner 2049" },
  "Seven Samurai": { title: "Seven Samurai" },
};

for (const [line, expected] of Object.entries(cases)) {
  test(`reads "${line}"`, () => assert.deepEqual(parseQuickAdd(line), expected));
}
