import { useState } from "react";
import { useNavigate } from "react-router";
import MovieForm from "../components/MovieForm.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { moviesApi } from "../lib/api.js";
import { parseQuickAdd } from "../lib/quickAdd.js";
import { buttonStyles, fieldStyles } from "../lib/ui.js";

export default function AddMovie() {
  const navigate = useNavigate();
  const [line, setLine] = useState("");
  const [draft, setDraft] = useState(null);

  async function create(movie) {
    const saved = await moviesApi.create(movie);
    navigate(`/movies/${saved.id}`, { state: { notice: "Movie added" } });
  }

  function fillForm(event) {
    event.preventDefault();
    if (line.trim()) setDraft({ line, values: parseQuickAdd(line) });
  }

  return (
    <>
      <PageHeader
        title="Add movie or TV show"
        description="Only the title is required. You can fill in the rest later"
      />

      <form onSubmit={fillForm} className="mb-10 max-w-3xl rounded-md bg-surface p-5">
        <label htmlFor="quick-add" className="mb-2 block text-sm font-medium">
          Quick add: write it in one line
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="quick-add"
            value={line}
            onChange={(event) => setLine(event.target.value)}
            placeholder="Zodiac 2007 mystery 157m by David Fincher"
            className={fieldStyles}
          />
          <button type="submit" className={`${buttonStyles.ghost} ring-1 ring-text/20`}>
            Fill the form
          </button>
        </div>
      </form>

      {/* A new key starts the form again with the values from the line. */}
      <MovieForm
        key={draft?.line}
        movie={draft?.values}
        submitLabel="Add movie"
        onSubmit={create}
      />
    </>
  );
}
