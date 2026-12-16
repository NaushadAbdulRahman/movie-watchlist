# Dusted

A personal movie watchlist and review manager (_Movie Watchlist & Review Management_).

> In development. This page grows as each feature is finished.

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:5180

## Commands

| Command          | What it does                                                      |
| ---------------- | ----------------------------------------------------------------- |
| `npm run dev`    | Starts the API (port 4000) and the React app (port 5180) together |
| `npm test`       | Runs the API tests                                                |
| `npm run lint`   | Checks the code for mistakes                                      |
| `npm run format` | Formats the code                                                  |
| `npm run build`  | Builds the React app for production                               |

If port 4000 is busy, set another one with the `API_PORT` environment variable.

## Folders

| Folder    | What is inside                                |
| --------- | --------------------------------------------- |
| `client/` | The React app (Vite, Tailwind CSS)            |
| `server/` | The REST API (Node.js, Express) and its tests |
