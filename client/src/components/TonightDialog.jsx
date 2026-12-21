import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useApi } from "../hooks/useApi.js";
import { moviesApi } from "../lib/api.js";
import { formatDuration, isShow } from "../lib/movies.js";
import { buttonStyles } from "../lib/ui.js";
import Poster from "./Poster.jsx";

const SHORTEST = 20;
const LONGEST = 220;

/** Say how long you have, get one film and the time it ends. */
export default function TonightDialog({ onClose }) {
  const dialogRef = useRef(null);
  const [minutes, setMinutes] = useState(130);
  const [skipped, setSkipped] = useState([]);
  const { data, error } = useApi((signal) => moviesApi.tonight(minutes, { signal }), minutes);

  useEffect(() => dialogRef.current.showModal(), []);

  const picks = data?.picks ?? [];
  const pick = picks.find(({ movie }) => !skipped.includes(movie.id));

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && dialogRef.current.close()}
      aria-labelledby="tonight-title"
      className="m-auto w-[min(920px,calc(100vw-32px))] overflow-auto rounded-lg bg-[#172134] text-text backdrop:bg-[#060a12]/80"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => dialogRef.current.close()}
        className="absolute top-3 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-md text-muted hover:text-text"
      >
        <X aria-hidden="true" className="size-5" />
      </button>

      <div className="grid md:grid-cols-[minmax(0,1fr)_320px]">
        <div className="p-6 sm:p-10">
          <h2 id="tonight-title" className="pr-10 text-xl font-semibold">
            How long have you got?
          </h2>
          <p className="mt-7 text-5xl leading-none font-semibold tracking-tight tabular-nums font-stretch-expanded sm:text-6xl">
            {formatDuration(minutes)}
          </p>
          <input
            type="range"
            min={SHORTEST}
            max={LONGEST}
            step="5"
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
            aria-label="Time you have"
            aria-valuetext={formatDuration(minutes)}
            className="mt-6 h-11 w-full cursor-pointer accent-text"
          />
          <p className="mt-2 text-muted">
            {data && `${picks.length} of your ${data.waitingCount} waiting films fit`}
          </p>
        </div>

        <div aria-live="polite" className="bg-surface p-6 sm:p-10 md:min-h-[480px]">
          {error && <p className="text-primary-text">{error.message}</p>}
          {pick && (
            <>
              <Poster movie={pick.movie} className="w-40" />
              <h3 className="mt-5 text-xl leading-tight font-semibold">{pick.movie.title}</h3>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                <li>
                  Start now and {isShow(pick.movie) ? "one episode" : "it"} ends at{" "}
                  {endTime(pick.movie.duration)}
                </li>
                <li>
                  It has waited {pick.waitingDays} {pick.waitingDays === 1 ? "day" : "days"}
                </li>
                {pick.isChange && <li>A change from your last film ({data.lastGenre})</li>}
                {pick.movie.savedReason && <li>You noted: {pick.movie.savedReason}</li>}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link to={`/movies/${pick.movie.id}`} className={buttonStyles.primary}>
                  Watch this
                </Link>
                <button
                  type="button"
                  className={buttonStyles.ghost}
                  onClick={() => setSkipped([...skipped, pick.movie.id])}
                >
                  Not tonight
                </button>
              </div>
            </>
          )}
          {data && !pick && (
            <>
              <h3 className="text-xl font-semibold">Nothing left that fits</h3>
              <p className="mt-2 text-muted">Give yourself more time, or start the list again.</p>
              {skipped.length > 0 && (
                <button
                  type="button"
                  className={`${buttonStyles.ghost} mt-4 -ml-4`}
                  onClick={() => setSkipped([])}
                >
                  Start again
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

const endTime = (minutes) =>
  new Date(Date.now() + minutes * 60_000).toLocaleTimeString("en", {
    hour: "numeric",
    minute: "2-digit",
  });
