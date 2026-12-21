import { Wind } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router";
import { dustLevel } from "../dust/dustTexture.js";
import { moviesApi } from "../lib/api.js";
import { todayIso, waitingDays } from "../lib/movies.js";
import { buttonStyles } from "../lib/ui.js";
import Beam from "./Beam.jsx";
import Dust from "./Dust.jsx";
import Poster from "./Poster.jsx";
import TonightDialog from "./TonightDialog.jsx";

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

/** The dusty films, longest waiting first. */
export const findDusty = (movies) =>
  movies
    .filter((movie) => dustLevel(waitingDays(movie)) > 0)
    .sort((a, b) => waitingDays(b) - waitingDays(a));

/** The top of the Dashboard: the film that waited longest, in a beam full of its dust. */
export default function DustHero({ movies }) {
  const dusty = findDusty(movies);
  const film = dusty[0];
  const posterRef = useRef(null);
  const dustRef = useRef(null);
  const [cleaned, setCleaned] = useState(false);
  const [error, setError] = useState(null);
  const [choosing, setChoosing] = useState(false);

  const left = cleaned ? dusty.slice(1) : dusty;
  const days = left.reduce((sum, movie) => sum + waitingDays(movie), 0);

  async function handleClean() {
    setCleaned(true);
    try {
      // Remembered on the server, so the film starts collecting dust again from today.
      await moviesApi.update(film.id, { dustedDate: todayIso() });
    } catch (problem) {
      setError(problem.message);
    }
  }

  return (
    <section
      aria-labelledby="hero-title"
      className="relative -mx-5 -mt-24 mb-10 grid items-center gap-8 overflow-hidden px-5 pt-28 pb-10 sm:-mx-8 sm:px-8 md:-mx-10 md:min-h-[600px] md:grid-cols-[minmax(0,1fr)_auto] md:gap-12 md:px-10 lg:pr-20"
    >
      <Beam days={days} target={posterRef} />

      <div className="relative max-w-2xl">
        <h1
          id="hero-title"
          className="text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[0.99] font-semibold tracking-[-0.035em] text-balance font-stretch-expanded"
        >
          {WORDS[left.length] ?? left.length} {left.length === 1 ? "film is" : "films are"}{" "}
          gathering dust
        </h1>
        <p className="mt-6 max-w-[44ch] text-lg text-[#cfd6e2]">
          Each speck in this light is one day a film has waited for you. There are{" "}
          <strong className="font-semibold text-text tabular-nums">
            {days.toLocaleString("en")}
          </strong>{" "}
          of them.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <button type="button" className={buttonStyles.primary} onClick={() => setChoosing(true)}>
            Pick one for tonight
          </button>
          {!cleaned && (
            <button
              type="button"
              className={buttonStyles.ghost}
              onClick={() => dustRef.current.blow()}
            >
              <Wind aria-hidden="true" />
              Blow the dust off
            </button>
          )}
        </div>
      </div>

      <figure className="relative mx-auto w-[min(290px,66vw)] md:w-[clamp(200px,25vw,290px)]">
        <div ref={posterRef}>
          <Poster movie={film} className="shadow-[0_36px_70px_-18px_rgb(0_0_0/0.65)]">
            {!cleaned && (
              <Dust ref={dustRef} days={waitingDays(film)} seed={film.id} onClean={handleClean} />
            )}
          </Poster>
        </div>
        <figcaption aria-live="polite" className="mt-4 min-h-[4.5rem] text-sm text-muted">
          {cleaned ? (
            <>
              <strong className="block text-base font-semibold text-text">
                {film.savedReason ? "Why you saved it" : "Clean again"}
              </strong>
              {film.savedReason ?? "It starts collecting dust again from today."}{" "}
              <Link to={`/movies/${film.id}`} className="text-text underline underline-offset-4">
                Open {film.title}
              </Link>
              {error && <span className="block text-primary-text">{error}</span>}
            </>
          ) : (
            <>
              <strong className="block text-base font-semibold text-text">
                {film.title} has waited {waitingDays(film)} days
              </strong>
              Drag across the poster to wipe it clean
            </>
          )}
        </figcaption>
      </figure>

      {choosing && <TonightDialog onClose={() => setChoosing(false)} />}
    </section>
  );
}
