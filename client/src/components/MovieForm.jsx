import { useState } from "react";
import { GENRES, STATUS_LABELS, TYPE_LABELS, todayIso } from "../lib/movies.js";
import { buttonStyles, fieldStyles } from "../lib/ui.js";

const EMPTY = {
  title: "",
  type: "MOVIE",
  episodes: "",
  releaseYear: "",
  genre: "",
  duration: "",
  director: "",
  posterUrl: "",
  description: "",
  status: "PLANNED",
  watchedDate: "",
  savedReason: "",
};

// The form keeps everything as text. These turn it into what the API expects.
const toNumber = (text) => (text.trim() === "" ? null : Number(text));
const toText = (text) => text.trim() || null;

/** Quick checks for instant feedback. The server checks everything again. */
function check(values) {
  const errors = {};
  const thisYear = new Date().getFullYear();
  if (!values.title.trim()) errors.title = "Title is required";
  const year = toNumber(values.releaseYear);
  if (year !== null && !(Number.isInteger(year) && year >= 1888 && year <= thisYear + 5)) {
    errors.releaseYear = `Release year must be from 1888 to ${thisYear + 5}`;
  }
  const minutes = toNumber(values.duration);
  if (minutes !== null && !(Number.isInteger(minutes) && minutes >= 1 && minutes <= 1000)) {
    errors.duration = "Duration must be whole minutes, from 1 to 1000";
  }
  const episodes = toNumber(values.episodes);
  if (episodes !== null && !(Number.isInteger(episodes) && episodes >= 1 && episodes <= 5000)) {
    errors.episodes = "Episodes must be a whole number from 1 to 5000";
  }
  if (values.posterUrl.trim() && !/^https?:\/\/\S+$/i.test(values.posterUrl.trim())) {
    errors.posterUrl = "Poster URL must start with http:// or https://";
  }
  if (values.watchedDate > todayIso()) errors.watchedDate = "Watched date cannot be in the future";
  return errors;
}

/** One form for both Add and Edit (the brief asks for a reusable form). */
export default function MovieForm({ movie, submitLabel, onSubmit }) {
  const [values, setValues] = useState(() =>
    movie
      ? Object.fromEntries(
          Object.keys(EMPTY).map((key) => [
            key,
            movie[key] == null ? EMPTY[key] : String(movie[key]),
          ]),
        )
      : EMPTY,
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (key) => (event) => setValues((old) => ({ ...old, [key]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const found = check(values);
    setErrors(found);
    setFormError(null);
    if (Object.keys(found).length > 0) {
      document.getElementById(`field-${Object.keys(found)[0]}`)?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        type: values.type,
        episodes: values.type === "SHOW" ? toNumber(values.episodes) : null,
        releaseYear: toNumber(values.releaseYear),
        genre: values.genre || null,
        duration: toNumber(values.duration),
        director: toText(values.director),
        posterUrl: toText(values.posterUrl),
        description: toText(values.description),
        status: values.status,
        // A cleared date is sent as null, to remove it. With no date at all, the server fills in today.
        ...(values.status === "WATCHED" && (values.watchedDate || movie?.watchedDate)
          ? { watchedDate: values.watchedDate || null }
          : {}),
        savedReason: toText(values.savedReason),
      });
    } catch (error) {
      setErrors(error.fields ?? {});
      setFormError(error.message);
      setSaving(false);
    }
  }

  const field = (key) => ({
    id: `field-${key}`,
    value: values[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `error-${key}` : undefined,
    className: fieldStyles,
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="grid max-w-3xl gap-6 sm:grid-cols-2">
      {formError && (
        <p
          role="alert"
          className="rounded-md bg-primary-text/10 px-4 py-3 text-primary-text sm:col-span-2"
        >
          {formError}
        </p>
      )}

      <Field label="Title" required error={errors.title} name="title" wide>
        <input {...field("title")} autoFocus={!movie} maxLength={200} />
      </Field>
      <Field label="Type" error={errors.type} name="type">
        <select {...field("type")} className={`${fieldStyles} cursor-pointer`}>
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      {values.type === "SHOW" ? (
        <Field label="Number of episodes" error={errors.episodes} name="episodes">
          <input {...field("episodes")} inputMode="numeric" placeholder="10" />
        </Field>
      ) : (
        <div className="hidden sm:block" />
      )}
      <Field label="Release year" error={errors.releaseYear} name="releaseYear">
        <input {...field("releaseYear")} inputMode="numeric" placeholder="1995" />
      </Field>
      <Field label="Genre" error={errors.genre} name="genre">
        <select {...field("genre")} className={`${fieldStyles} cursor-pointer`}>
          <option value="">Choose a genre</option>
          {GENRES.map((genre) => (
            <option key={genre}>{genre}</option>
          ))}
        </select>
      </Field>
      <Field
        label={values.type === "SHOW" ? "Minutes per episode" : "Duration in minutes"}
        error={errors.duration}
        name="duration"
      >
        <input {...field("duration")} inputMode="numeric" placeholder="170" />
      </Field>
      <Field
        label={values.type === "SHOW" ? "Creator" : "Director"}
        error={errors.director}
        name="director"
      >
        <input {...field("director")} maxLength={100} />
      </Field>
      <Field label="Status" error={errors.status} name="status">
        <select {...field("status")} className={`${fieldStyles} cursor-pointer`}>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      {values.status === "WATCHED" ? (
        <Field
          label="Date watched"
          hint={movie?.watchedDate ? "Clear it if you are not sure" : "Leave empty for today"}
          error={errors.watchedDate}
          name="watchedDate"
        >
          <input
            {...field("watchedDate")}
            type="date"
            max={todayIso()}
            className={`${fieldStyles} [color-scheme:dark]`}
          />
        </Field>
      ) : (
        <div className="hidden sm:block" />
      )}
      <Field
        label="Poster link"
        hint="Optional. A web address of an image"
        error={errors.posterUrl}
        name="posterUrl"
        wide
      >
        <input {...field("posterUrl")} type="url" placeholder="https://" />
      </Field>
      <Field label="Description" error={errors.description} name="description" wide>
        <textarea
          {...field("description")}
          rows={3}
          maxLength={2000}
          className={`${fieldStyles} h-auto py-2.5`}
        />
      </Field>
      <Field
        label="Why you saved it"
        hint="Who recommended it, or what made you curious"
        error={errors.savedReason}
        name="savedReason"
        wide
      >
        <input {...field("savedReason")} maxLength={200} />
      </Field>

      <div className="sm:col-span-2">
        <button type="submit" className={buttonStyles.primary} disabled={saving}>
          {saving ? "Saving" : submitLabel}
        </button>
      </div>
    </form>
  );
}

function Field({ label, name, hint, error, required, wide, children }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`field-${name}`} className="mb-2 block text-sm font-medium">
        {label}
        {required && <span className="text-primary-text"> (required)</span>}
      </label>
      {children}
      {error ? (
        <p id={`error-${name}`} className="mt-1.5 text-sm text-primary-text">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>
      )}
    </div>
  );
}
