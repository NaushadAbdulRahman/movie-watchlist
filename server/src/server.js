import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { createJsonStore } from "./storage/jsonStore.js";

// Not the generic PORT: other tools set that one for the React app, and both would fight over it.
const port = Number(process.env.API_PORT) || 4000;
const dataFile = (name) => fileURLToPath(new URL(`../data/${name}`, import.meta.url));

const store = createJsonStore({
  filePath: process.env.MOVIES_FILE || dataFile("movies.json"),
  seedPath: dataFile("seed.json"),
});

// Load the file before taking requests, so a broken file is reported at once.
await store.readAll();

createApp({ store }).listen(port, (error) => {
  if (error) {
    const reason = error.code === "EADDRINUSE" ? `Port ${port} is already in use` : error.message;
    console.error(`The API could not start: ${reason}`);
    process.exit(1);
  }
  console.log(`The API is running on http://localhost:${port}/api`);
});
