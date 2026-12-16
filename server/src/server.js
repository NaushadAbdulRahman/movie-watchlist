import { createApp } from "./app.js";

// Not the generic PORT: other tools set that one for the React app, and both would fight over it.
const port = Number(process.env.API_PORT) || 4000;

createApp().listen(port, (error) => {
  if (error) {
    const reason = error.code === "EADDRINUSE" ? `Port ${port} is already in use` : error.message;
    console.error(`The API could not start: ${reason}`);
    process.exit(1);
  }
  console.log(`The API is running on http://localhost:${port}/api`);
});
