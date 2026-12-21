# Dusted

**Movie Watchlist & Review Management.** A personal web app to organise movies, record ratings and reviews, and explore your viewing history.

Films you save for later gather dust the longer you ignore them. Wipe the dust off to see why you saved one, or say how long you have tonight and let the app pick.

![Dashboard with a projector beam shining on a dusty poster](docs/screenshots/dashboard.png)

## Run it

You need [Node.js](https://nodejs.org) 20.19 or newer. There is no database and no account to set up.

```bash
npm install
npm run dev
```

Open http://localhost:5180. The app starts with 24 sample films and 5 TV shows. Your changes are saved in `server/data/movies.json`; delete that file to start again from the samples.

If port 4000 is busy, set another one with the `API_PORT` environment variable.

## Features

**Movies**

- Add, view, edit and delete movies and TV shows, with one reusable form
- Posters from any image link you paste in
- Planned, Watching and Watched, with the date you finished
- Ratings from 1 to 10, reviews and favorites
- Search by title. Filter by type, genre, year, status and rating. Filters stay in the address, so Back and refresh keep them
- Dashboard with collection size, watched count, watchlist and average rating
- Statistics: total watch time, films per month and genres

**What makes it different**

- **Dust:** every speck in the projector beam is one real day a film has waited
- **Tonight:** set the time you have and get one film, with the time it ends
- **Printed posters:** a film without a poster link gets its own, drawn from its title, genre and year
- **Rating neighbours:** point at a score to see the films you already gave it
- **Quick add:** `Zodiac 2007 mystery 157m by David Fincher` fills the form
- **Watch or save:** compares the genres you save with the ones you really watch

| All movies                                      | Tonight                                         |
| ----------------------------------------------- | ----------------------------------------------- |
| ![Poster grid](docs/screenshots/all-movies.png) | ![Tonight picker](docs/screenshots/tonight.png) |

| Details                                        | Statistics                                 |
| ---------------------------------------------- | ------------------------------------------ |
| ![Movie details](docs/screenshots/details.png) | ![Charts](docs/screenshots/statistics.png) |

## How it works

```
Browser  ->  React (Vite)  ->  Express API  ->  JSON file
             pages, forms      validation,       server/data/movies.json
             and charts        CRUD, statistics
```

- **Safe saving:** changes run one at a time, and each save writes a temporary file and then swaps it in. Two requests cannot overwrite each other, and a crash cannot leave a half-written file.
- **Validation on the server:** every problem is reported at once, with a message for each field.
- **No external movie API:** all details are entered by hand. The sample posters are plain links to images on Wikipedia. They belong to their studios and are not copied into this repository. The screenshots above show the printed posters, which also appear when you are offline.

| Part     | Technology                                                            |
| -------- | --------------------------------------------------------------------- |
| Frontend | React, Vite, Tailwind CSS, React Router, Recharts, Lucide React, GSAP |
| Backend  | Node.js, Express                                                      |
| Storage  | One local JSON file                                                   |
| Tests    | Node test runner, Supertest, Playwright, Postman                      |

## API

See [docs/api.md](docs/api.md) for fields, filters and error answers.

| Route                          | Purpose                                       |
| ------------------------------ | --------------------------------------------- |
| `GET /api/movies`              | List movies, with optional search and filters |
| `GET /api/movies/:id`          | Get one movie                                 |
| `POST /api/movies`             | Add a movie                                   |
| `PUT /api/movies/:id`          | Update details, status, rating or favorite    |
| `DELETE /api/movies/:id`       | Delete a movie                                |
| `GET /api/statistics`          | Calculated viewing statistics                 |
| `GET /api/tonight?minutes=120` | Films that fit the time you have (extra)      |

## Tests

Results: [docs/test-results/README.md](docs/test-results/README.md)

| Command                | What it checks                                                                               |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `npm test`             | API, storage and logic                                                                       |
| `npm run test:browser` | The whole app in Microsoft Edge, desktop and phone. For Chrome, set `BROWSER_CHANNEL=chrome` |
| `npm run lint`         | Code quality                                                                                 |

To check the API by hand, import `docs/postman/movie-watchlist.postman_collection.json` into Postman and run it while the app is running.

## Folders

```
client/src/    pages, components, hooks, lib, posters, dust
server/src/    movies, statistics, tonight, storage, middleware
server/data/   seed.json (sample films)
e2e/           browser tests
docs/          API guide, test results, Postman collection, screenshots
```
