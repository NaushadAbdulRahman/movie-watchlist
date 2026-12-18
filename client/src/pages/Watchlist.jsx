import MovieListPage from "../components/MovieListPage.jsx";

const byOldestFirst = (a, b) => a.addedDate.localeCompare(b.addedDate);

export default function Watchlist() {
  return (
    <MovieListPage
      title="Watchlist"
      description="What you are watching now, and what is waiting"
      filters={{}}
      sections={(movies) => [
        { title: "Watching now", movies: movies.filter((m) => m.status === "WATCHING") },
        {
          title: "Planned, waiting longest first",
          movies: movies.filter((m) => m.status === "PLANNED").sort(byOldestFirst),
        },
      ]}
      empty={{
        title: "Your watchlist is empty",
        text: "Add a film you want to watch.",
        action: "Add a movie",
        to: "/movies/new",
      }}
    />
  );
}
