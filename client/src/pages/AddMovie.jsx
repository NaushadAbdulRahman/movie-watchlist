import { useNavigate } from "react-router";
import MovieForm from "../components/MovieForm.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { moviesApi } from "../lib/api.js";

export default function AddMovie() {
  const navigate = useNavigate();

  async function create(movie) {
    const saved = await moviesApi.create(movie);
    navigate(`/movies/${saved.id}`, { state: { notice: "Movie added" } });
  }

  return (
    <>
      <PageHeader
        title="Add movie"
        description="Only the title is required. You can fill in the rest later"
      />
      <MovieForm submitLabel="Add movie" onSubmit={create} />
    </>
  );
}
