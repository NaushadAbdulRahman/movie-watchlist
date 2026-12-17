import assert from "node:assert/strict";
import { test } from "node:test";
import request from "supertest";
import { makeTestApp } from "./helpers.js";

const { app } = await makeTestApp();

test("GET /api/health says the server is ok", async () => {
  const response = await request(app).get("/api/health");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: "ok" });
});

test("an unknown address gets a clear 404 message", async () => {
  const response = await request(app).get("/api/popcorn");

  assert.equal(response.status, 404);
  assert.equal(response.body.message, "There is no route for GET /api/popcorn");
});
