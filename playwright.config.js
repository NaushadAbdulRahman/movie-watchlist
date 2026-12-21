import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const APP = "http://localhost:5190";
const API_PORT = "4200";

/** Functional tests in a real browser. They use their own ports and data, never your movies. */
export default defineConfig({
  testDir: "e2e",
  workers: 1, // the tests share one data file
  timeout: 30_000,
  reporter: [["list"], ["html", { open: "never" }]],
  // Uses the Edge that comes with Windows. Set BROWSER_CHANNEL=chrome to use Chrome.
  use: { baseURL: APP, channel: process.env.BROWSER_CHANNEL ?? "msedge" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "phone",
      use: { ...devices["Pixel 7"], channel: process.env.BROWSER_CHANNEL ?? "msedge" },
    },
  ],
  webServer: [
    {
      command: "npm run start --workspace server",
      url: `http://localhost:${API_PORT}/api/health`,
      env: { API_PORT, MOVIES_FILE: path.join(tmpdir(), `movie-watchlist-e2e-${Date.now()}.json`) },
    },
    {
      // The finished build, exactly as it would be published.
      command: "npm run build && npm run preview --workspace client -- --port 5190 --strictPort",
      url: APP,
      env: { API_PORT },
    },
  ],
});
