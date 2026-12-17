import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { createJsonStore } from "../src/storage/jsonStore.js";
import { makeTestApp } from "./helpers.js";

test("400 changes at the same moment are all saved", async () => {
  const { filePath } = await makeTestApp();
  const store = createJsonStore({ filePath });

  await Promise.all(Array.from({ length: 400 }, (_, i) => store.update((list) => list.push(i))));

  const saved = JSON.parse(await readFile(filePath, "utf8"));
  assert.equal(saved.length, 400);
});

test("records are still there after a restart", async () => {
  const { filePath } = await makeTestApp();
  await createJsonStore({ filePath }).update((list) => list.push({ title: "Heat" }));

  const restarted = createJsonStore({ filePath });
  assert.deepEqual(await restarted.readAll(), [{ title: "Heat" }]);
});

test("a failed change saves nothing", async () => {
  const { filePath } = await makeTestApp([{ title: "Heat" }]);
  const store = createJsonStore({ filePath });

  await assert.rejects(
    store.update((list) => {
      list.push({ title: "Half done" });
      throw new Error("stop");
    }),
  );

  assert.deepEqual(await store.readAll(), [{ title: "Heat" }]);
  assert.deepEqual(JSON.parse(await readFile(filePath, "utf8")), [{ title: "Heat" }]);
});

test("the first run starts from the sample file", async () => {
  const { folder } = await makeTestApp();
  const seedPath = path.join(folder, "seed.json");
  await writeFile(seedPath, JSON.stringify([{ title: "Sample" }]));

  const store = createJsonStore({ filePath: path.join(folder, "new.json"), seedPath });

  assert.deepEqual(await store.readAll(), [{ title: "Sample" }]);
});

test("a broken file is reported and left untouched", async () => {
  const { filePath } = await makeTestApp();
  await writeFile(filePath, "{ not json");

  await assert.rejects(createJsonStore({ filePath }).readAll(), /not valid JSON/);
  assert.equal(await readFile(filePath, "utf8"), "{ not json");
});
