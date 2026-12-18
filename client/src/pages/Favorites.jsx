import MovieListPage from "../components/MovieListPage.jsx";

export default function Favorites() {
  return (
    <MovieListPage
      title="Favorites"
      description="The films you would watch again"
      filters={{ favorite: "true", sort: "rating" }}
      sections={(movies) => [{ title: "Your favorites", movies }]}
      empty={{
        title: "No favorites yet",
        text: "Open a film and press Add to favorites.",
        action: "Browse all movies",
      }}
    />
  );
}
