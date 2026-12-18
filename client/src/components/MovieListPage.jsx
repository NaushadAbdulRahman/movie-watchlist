import { Link } from "react-router";
import { useApi } from "../hooks/useApi.js";
import { moviesApi } from "../lib/api.js";
import { buttonStyles } from "../lib/ui.js";
import MovieGrid from "./MovieGrid.jsx";
import PageHeader from "./PageHeader.jsx";
import { LoadError, LoadingGrid, Message } from "./States.jsx";

/**
 * Watchlist, Watched and Favorites are the same page with a different question to the API.
 * `sections` splits the answer into groups, each with a heading.
 */
export default function MovieListPage({ title, description, filters, sections, empty }) {
  const key = JSON.stringify(filters);
  const {
    data: movies,
    error,
    loading,
    reload,
  } = useApi((signal) => moviesApi.list(JSON.parse(key), { signal }), key);

  let content;
  if (loading) content = <LoadingGrid count={5} />;
  else if (error) content = <LoadError error={error} onRetry={reload} />;
  else if (movies.length === 0) {
    content = (
      <Message
        title={empty.title}
        action={
          <Link to={empty.to ?? "/movies"} className={buttonStyles.quiet}>
            {empty.action}
          </Link>
        }
      >
        {empty.text}
      </Message>
    );
  } else {
    content = sections(movies)
      .filter((section) => section.movies.length > 0)
      .map((section) => (
        <section key={section.title} aria-labelledby={`section-${section.title}`} className="mb-12">
          <h2 id={`section-${section.title}`} className="mb-5 text-xl font-semibold">
            {section.title}{" "}
            <span className="text-base font-normal text-muted">{section.movies.length}</span>
          </h2>
          <MovieGrid movies={section.movies} />
        </section>
      ));
  }

  return (
    <>
      <PageHeader title={title} description={description} />
      {content}
    </>
  );
}
