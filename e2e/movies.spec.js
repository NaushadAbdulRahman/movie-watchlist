import { expect, test } from "@playwright/test";

const unique = (name) => `${name} ${Date.now()}`;

/** Fails a test if the page itself crashed, even when everything on screen looks fine. */
test.beforeEach(async ({ page }) => {
  // Real poster sites are not part of these tests, and must not be flooded by them.
  await page.route("https://upload.wikimedia.org/**", (route) => route.abort());
  page.on("pageerror", (error) => {
    throw error;
  });
});

async function addMovie(request, fields) {
  const response = await request.post("/api/movies", { data: fields });
  return response.json();
}

test("full workflow: add, set status, mark watched, rate, review, favorite, edit, delete", async ({
  page,
}) => {
  const title = unique("Workflow Film");
  await page.goto("/movies/new");
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Release year").fill("2007");
  await page.locator("#field-genre").selectOption("Mystery");
  await page.getByLabel("Duration in minutes").fill("157");
  await page.getByRole("button", { name: "Add movie" }).click();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();

  await page.getByRole("radio", { name: "Watching" }).click();
  await expect(page.getByText("Marked as watching")).toBeVisible();
  await page.getByRole("radio", { name: "Watched" }).click();
  await expect(page.getByLabel("Finished on")).not.toHaveValue("");

  await page.getByRole("radio", { name: "8 out of 10" }).click();
  await expect(page.getByText("Rated 8 out of 10")).toBeVisible();
  await page.getByLabel("Your review").fill("Tense and patient.");
  await page.getByRole("button", { name: "Save review" }).click();
  await expect(page.getByText("Review saved")).toBeVisible();
  await page.getByRole("button", { name: "Add to favorites" }).click();
  await expect(page.getByText("Added to favorites")).toBeVisible();

  // Everything is still there after a full reload.
  await page.reload();
  await expect(page.getByRole("radio", { name: "8 out of 10" })).toBeChecked();
  await expect(page.getByLabel("Your review")).toHaveValue("Tense and patient.");

  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Director").fill("David Fincher");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Directed by David Fincher")).toBeVisible();

  const address = page.url();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Delete movie" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "All movies" })).toBeVisible();
  await page.goto(address);
  await expect(page.getByText("This movie does not exist")).toBeVisible();
});

test("the form explains invalid input", async ({ page }) => {
  await page.goto("/movies/new");
  await page.getByLabel("Release year").fill("1700");
  await page.getByRole("button", { name: "Add movie" }).click();
  await expect(page.getByText("Title is required", { exact: true })).toBeVisible();
  await expect(page.getByText(/Release year must be from 1888/)).toBeVisible();
  await expect(page.getByLabel("Title")).toBeFocused();
});

test("clearing the watched date on the edit page removes it", async ({ page, request }) => {
  const film = await addMovie(request, { title: unique("Dated"), status: "WATCHED" });
  await page.goto(`/movies/${film.id}/edit`);
  await page.getByLabel("Date watched").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByLabel("Finished on")).toHaveValue("");
  await request.delete(`/api/movies/${film.id}`);
});

test("adds a TV show with episodes and finds it with the type filter", async ({
  page,
  request,
}) => {
  const title = unique("Test Show");
  await page.goto("/movies/new");
  await page.getByLabel("Title").fill(title);
  await page.locator("#field-type").selectOption("SHOW");
  await page.getByLabel("Number of episodes").fill("8");
  await page.getByLabel("Minutes per episode").fill("50");
  await page.getByRole("button", { name: "Add movie" }).click();
  await expect(page.getByText("TV show, 8 episodes, 50 min each")).toBeVisible();
  const id = page.url().split("/").pop();

  await page.goto("/movies?type=SHOW");
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Parasite" })).toHaveCount(0);
  await request.delete(`/api/movies/${id}`);
});

test("a poster that is refused at first is tried again", async ({ page, request }) => {
  const pixel = Buffer.from("R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==", "base64");
  let requests = 0;
  await page.route("https://posters.example/**", (route) => {
    requests += 1;
    return requests === 1
      ? route.fulfill({ status: 429 })
      : route.fulfill({ contentType: "image/gif", body: pixel });
  });
  const film = await addMovie(request, {
    title: unique("Refused"),
    posterUrl: "https://posters.example/one.gif",
  });
  await page.goto(`/movies/${film.id}`);
  await expect(page.locator("article img")).toHaveJSProperty("naturalWidth", 1, {
    timeout: 10_000,
  });
  expect(requests).toBe(2);
  await request.delete(`/api/movies/${film.id}`);
});

test("quick add fills the form from one line", async ({ page }) => {
  await page.goto("/movies/new");
  await page.getByLabel(/Quick add/).fill("Zodiac 2007 mystery 157m by David Fincher");
  await page.getByRole("button", { name: "Fill the form" }).click();
  await expect(page.getByLabel("Title")).toHaveValue("Zodiac");
  await expect(page.getByLabel("Release year")).toHaveValue("2007");
  await expect(page.locator("#field-genre")).toHaveValue("Mystery");
  await expect(page.getByLabel("Duration in minutes")).toHaveValue("157");
  await expect(page.getByLabel("Director")).toHaveValue("David Fincher");
});

test("search and filters work together and survive a reload", async ({ page }) => {
  await page.goto("/movies");
  await page.getByLabel("Search by title").fill("inter");
  await expect(page.getByRole("heading", { name: "Interstellar" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(1);

  await page.goto("/movies?genre=Sci-fi&status=WATCHED&rating=8");
  await expect(page.getByRole("article")).toHaveCount(2);
  await page.getByLabel("Release year").fill("2010");
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Inception" })).toBeVisible();

  await page.getByLabel("Search by title").fill("zzz");
  await expect(page.getByText("No movies match")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByLabel("Release year")).toHaveValue("");
});

test("Watchlist, Watched and Favorites show the right films", async ({ page }) => {
  await page.goto("/watchlist");
  await expect(page.getByRole("heading", { name: "Spirited Away" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Parasite" })).toHaveCount(0);
  await page.goto("/watched");
  await expect(page.getByRole("heading", { name: "Parasite" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Spirited Away" })).toHaveCount(0);
  await page.goto("/favorites");
  await expect(page.getByRole("heading", { name: "The Godfather" })).toBeVisible();
});

test("dashboard and statistics match the stored records", async ({ page, request }) => {
  const stats = await (await request.get("/api/statistics")).json();
  await page.goto("/");
  const summary = page.getByRole("region", { name: "Summary" });
  for (const value of [
    stats.totalMovies,
    stats.watchedCount,
    stats.watchlistCount,
    stats.averageRating,
  ]) {
    await expect(summary.getByText(String(value), { exact: true }).first()).toBeVisible();
  }
  await page.goto("/statistics");
  await expect(
    page.getByText(`${Math.floor(stats.totalWatchMinutes / 60)} h`, { exact: false }).first(),
  ).toBeVisible();
  await expect(page.locator(".recharts-surface").first()).toBeVisible();
});

test("dragging wipes the dust off, and the server remembers it", async ({ page, request }) => {
  const film = await addMovie(request, { title: unique("Dusty") });
  await request.put(`/api/movies/${film.id}`, { data: { dustedDate: "2026-01-01" } });
  await page.goto(`/movies/${film.id}`);
  const canvas = page.locator("article canvas");
  const box = await canvas.boundingBox();
  for (let y = 0.08; y < 1 && (await canvas.count()); y += 0.14) {
    await page.mouse.move(box.x + 5, box.y + box.height * y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 5, box.y + box.height * y, { steps: 6 });
    await page.mouse.up();
  }
  await expect(page.getByText("Dust wiped off")).toBeVisible();
  const saved = await (await request.get(`/api/movies/${film.id}`)).json();
  expect(saved.dustedDate).not.toBe("2026-01-01");
  await request.delete(`/api/movies/${film.id}`);
});

test("the dust can be blown off with a button, without dragging", async ({ page }) => {
  await page.goto("/");
  const before = await page.getByRole("heading", { level: 1 }).innerText();
  await page.getByRole("button", { name: "Blow the dust off" }).click();
  await expect(page.getByRole("button", { name: "Blow the dust off" })).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(before);
});

test("Tonight offers a film that fits, and another one on request", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pick one for tonight" }).click();
  const dialog = page.getByRole("dialog", { name: "How long have you got?" });
  const pick = dialog.getByRole("heading", { level: 3 });
  const first = await pick.innerText();
  await expect(dialog.getByText(/ends at/)).toBeVisible();
  await dialog.getByRole("button", { name: "Not tonight" }).click();
  await expect(pick).not.toHaveText(first);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("pointing at a score shows the films that already have it", async ({ page, request }) => {
  const [parasite] = await (await request.get("/api/movies?search=parasite")).json();
  await page.goto(`/movies/${parasite.id}`);
  await page.getByRole("radio", { name: "10 out of 10" }).focus();
  await expect(page.getByText("You also gave 10 to The Godfather")).toBeVisible();
});

test("a server problem shows a clear message and Try again works", async ({ page }) => {
  await page.route("**/api/movies*", (route) => route.abort());
  await page.goto("/movies");
  await expect(page.getByText(/The server cannot be reached/)).toBeVisible();
  await page.unroute("**/api/movies*");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("article").first()).toBeVisible();
});

test("no page is wider than the screen", async ({ page, request }) => {
  // A single very long word is the hardest title to fit.
  const film = await addMovie(request, { title: "Supercalifragilistic".repeat(4) });
  for (const path of [
    "/",
    "/movies",
    "/watchlist",
    "/watched",
    "/favorites",
    "/statistics",
    "/movies/new",
    `/movies/${film.id}`,
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible();
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(extra, path).toBeLessThanOrEqual(0);
  }
  await request.delete(`/api/movies/${film.id}`);
});
