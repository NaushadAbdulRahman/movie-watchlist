# API guide

Base address: `http://localhost:4000/api`. Requests and answers are JSON.

## Movie fields

| Field                               | Rule                                                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `id`                                | Made by the server                                                                                             |
| `title`                             | Required, up to 200 characters                                                                                 |
| `type`                              | Extra: `MOVIE` (default) or `SHOW`                                                                             |
| `episodes`                          | Extra: whole number from 1 to 5000, or null. Only for a TV show                                                |
| `releaseYear`                       | Whole number from 1888 to five years ahead, or null                                                            |
| `genre`                             | One of the 14 genres in `server/src/movies/constants.js`, or null                                              |
| `duration`                          | Whole minutes from 1 to 1000, or null. For a TV show, the length of one episode                                |
| `director`, `description`, `review` | Text, or null                                                                                                  |
| `posterUrl`                         | Address starting with http:// or https://, or null                                                             |
| `status`                            | `PLANNED` (default), `WATCHING` or `WATCHED`                                                                   |
| `rating`                            | Whole number from 1 to 10, or null                                                                             |
| `isFavorite`                        | true or false (default false)                                                                                  |
| `addedDate`                         | Set by the server                                                                                              |
| `watchedDate`                       | YYYY-MM-DD, not in the future. Only for watched movies. Filled in with today when a movie is marked as watched |
| `savedReason`                       | Extra: why you saved it, up to 200 characters                                                                  |
| `dustedDate`                        | Extra: when the dust was last wiped off                                                                        |

## List filters

`GET /api/movies?search=heat&type=MOVIE&genre=Crime&year=1995&status=WATCHED&rating=8&favorite=true&sort=title`

All are optional and can be combined. `rating` is the minimum rating. `sort` is `added` (default), `title`, `year` or `rating`.

`PUT` changes only the fields you send.

## Answers

| Status | Meaning                                       |
| ------ | --------------------------------------------- |
| 200    | Done                                          |
| 201    | Movie created                                 |
| 204    | Movie deleted, no content                     |
| 400    | Invalid input. `fields` explains each problem |
| 404    | The movie or address does not exist           |
| 500    | Server error                                  |

```json
{
  "message": "Some movie details are not valid",
  "fields": { "rating": "Rating must be a whole number from 1 to 10" }
}
```
