import { useNavigate, useParams } from "react-router";
import MovieForm from "../components/MovieForm.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { LoadError } from "../components/States.jsx";
import { useApi } from "../hooks/useApi.js";
import { moviesApi } from "../lib/api.js";
import NotFound from "./NotFound.jsx";

export default function EditMovie() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    data: movie,
    error,
    loading,
    reload,
  } = useApi((signal) => moviesApi.get(id, { signal }), id);

  if (error?.status === 404) return <NotFound what="movie" />;
  if (error) return <LoadError error={error} onRetry={reload} />;
  if (loading)
    return (
      <p role="status" className="text-muted">
        Loading the movie
      </p>
    );

  async function save(changes) {
    await moviesApi.update(id, changes);
    navigate(`/movies/${id}`, { state: { notice: "Changes saved" } });
  }

  return (
    <>
      <PageHeader title={`Edit ${movie.title}`} />
      <MovieForm movie={movie} submitLabel="Save changes" onSubmit={save} />
    </>
  );
}
