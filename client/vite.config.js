import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiPort = Number(process.env.API_PORT) || 4000;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5180,
    // The browser only talks to Vite. Vite passes every /api request on to Express.
    proxy: { "/api": `http://localhost:${apiPort}` },
  },
});
