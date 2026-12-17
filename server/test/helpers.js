import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after } from "node:test";
import { createApp } from "../src/app.js";
import { createJsonStore } from "../src/storage/jsonStore.js";

/** A fresh app with its own temporary data file, deleted when the test file ends. */
export async function makeTestApp(movies = []) {
  const folder = await mkdtemp(path.join(tmpdir(), "movie-watchlist-test-"));
  after(() => rm(folder, { recursive: true, force: true }));

  const filePath = path.join(folder, "movies.json");
  await writeFile(filePath, JSON.stringify(movies));
  const store = createJsonStore({ filePath });
  return { app: createApp({ store }), store, filePath, folder };
}
