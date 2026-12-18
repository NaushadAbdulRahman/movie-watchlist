import MovieListPage from "../components/MovieListPage.jsx";

const byLatestWatched = (a, b) => (b.watchedDate ?? "").localeCompare(a.watchedDate ?? "");

export default function Watched() {
  return (
    <MovieListPage
      title="Watched"
      description="Everything you have finished, latest first"
      filters={{ status: "WATCHED" }}
      sections={(movies) => [{ title: "Finished", movies: [...movies].sort(byLatestWatched) }]}
      empty={{
        title: "Nothing watched yet",
        text: "Mark a film as watched on its page to see it here.",
        action: "Go to your watchlist",
        to: "/watchlist",
      }}
    />
  );
}
