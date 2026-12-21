# Test results

Run on 21 December 2026 on Windows 11 with Node.js 20.19.4.

| Tests                           | Tool                        | Result                 |
| ------------------------------- | --------------------------- | ---------------------- |
| API, storage and statistics     | Node test runner, Supertest | 48 of 48 passed        |
| Quick add logic                 | Node test runner            | 8 of 8 passed          |
| Whole app, desktop (1440 x 900) | Playwright, Microsoft Edge  | 15 of 15 passed        |
| Whole app, phone (Pixel 7 size) | Playwright, Microsoft Edge  | 15 of 15 passed        |
| API by hand                     | Postman, 14 requests        | 29 of 29 checks passed |

## Acceptance criteria from the brief

| Requirement                                                         | Result | Checked by                                                                                  |
| ------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| Movie records persist after restarting the backend                  | Pass   | `server/test/storage.test.js`                                                               |
| Invalid ratings, missing titles and invalid statuses are rejected   | Pass   | `server/test/movies.test.js`, `server/test/rating.test.js`, Postman                         |
| Search, filters, watch status and statistics reflect stored records | Pass   | `e2e/movies.spec.js`, `server/test/statistics.test.js`                                      |
| The interface works on desktop and mobile screen sizes              | Pass   | Every browser test runs at both sizes, and one checks that no page is wider than the screen |
| API failures and missing records display clear error messages       | Pass   | `e2e/movies.spec.js`                                                                        |

## Functional tests

Each one ran on desktop and phone.

| Test                                                                        | Result |
| --------------------------------------------------------------------------- | ------ |
| Add, set status, mark watched, rate, review, favorite, reload, edit, delete | Pass   |
| The form explains invalid input and moves to the first problem              | Pass   |
| Clearing the watched date on the edit page removes it                       | Pass   |
| A TV show is added with episodes and found with the type filter             | Pass   |
| A poster refused by its site is tried again                                 | Pass   |
| Quick add fills the form from one line                                      | Pass   |
| Search and filters work together, survive a reload and can be cleared       | Pass   |
| Watchlist, Watched and Favorites show the right films                       | Pass   |
| Dashboard and Statistics match the stored records                           | Pass   |
| Dragging wipes the dust off, and the server remembers it                    | Pass   |
| The dust can be cleared with a button, without dragging                     | Pass   |
| Tonight offers a film that fits, and another one on request                 | Pass   |
| Pointing at a score shows the films that already have it                    | Pass   |
| A server problem shows a clear message, and Try again works                 | Pass   |
| No page is wider than the screen                                            | Pass   |

## Saving safely

The storage test sends 400 changes at the same moment. All 400 are saved.

## Postman

Run on 17 December 2026, and repeated on the final version on 21 December with the same result.

![Postman run, part 1](postman-run-2026-12-17-part1.png)
![Postman run, part 2](postman-run-2026-12-17-part2.png)
![Postman run, part 3](postman-run-2026-12-17-part3.png)
