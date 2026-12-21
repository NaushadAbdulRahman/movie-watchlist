import { useEffect, useId, useState } from "react";
import { fitTitle } from "../posters/fitTitle.js";
import { designPoster } from "../posters/motifs.js";

const TRIES = 4;

/** The poster image if its link works, otherwise a poster printed from the title, genre and year. */
export default function Poster({ movie, className = "", children }) {
  const { showImage, attempt, onError } = useImageWithRetry(movie.posterUrl);

  return (
    <div
      className={`@container relative aspect-[2/3] overflow-hidden rounded-[3px] bg-surface ${className}`}
    >
      {showImage ? (
        <img
          key={attempt}
          src={movie.posterUrl}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={onError}
          className="size-full object-cover"
        />
      ) : (
        <PrintedPoster movie={movie} />
      )}
      {children}
    </div>
  );
}

/**
 * Image sites refuse many requests at once (status 429). So a failed image waits a little and
 * tries again, a bit longer each time. The printed poster shows while it waits.
 */
function useImageWithRetry(url) {
  // The url is kept too, so a corrected link starts again from the first try.
  const [state, setState] = useState({ url, attempt: 1, waiting: false });
  const { attempt, waiting } = state.url === url ? state : { attempt: 1, waiting: false };

  useEffect(() => {
    if (!waiting || attempt >= TRIES) return;
    // The random part stops a whole page of posters from all trying again at the same moment.
    const delay = attempt * 1500 + Math.random() * 3000;
    const timer = setTimeout(() => setState({ url, attempt: attempt + 1, waiting: false }), delay);
    return () => clearTimeout(timer);
  }, [url, attempt, waiting]);

  return {
    showImage: Boolean(url) && !waiting,
    attempt,
    onError: () => setState({ url, attempt, waiting: true }),
  };
}

function PrintedPoster({ movie }) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const lines = useFittedTitle(movie.title);
  const { paper, ink, title, credit, hideCredit, art } = designPoster(movie, id);
  const atTop = title === "top";

  return (
    // The title is also written next to every poster, so screen readers can skip this drawing.
    <div
      aria-hidden="true"
      className="absolute inset-0 select-none"
      style={{ background: paper, color: ink }}
    >
      <svg
        viewBox="0 0 300 450"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full"
        // Safe: this SVG is built only from our own shapes and numbers, never from typed text.
        dangerouslySetInnerHTML={{ __html: art }}
      />
      <p
        className="absolute inset-x-[6cqw] leading-[0.84] font-extrabold tracking-[-0.01em] whitespace-nowrap"
        style={atTop ? { top: "7cqw" } : { bottom: "13.5cqw" }}
      >
        {lines.map((line) => (
          <span
            key={line.text}
            className="block"
            style={{ fontSize: `${line.size}cqw`, fontStretch: `${line.stretch}%` }}
          >
            {line.text}
          </span>
        ))}
      </p>
      {!hideCredit && (
        <p
          className="absolute inset-x-[6cqw] bottom-[6cqw] flex justify-between gap-[4cqw] text-[4.4cqw] leading-none font-semibold"
          style={{ color: atTop ? credit : undefined }}
        >
          <span className="truncate">{movie.director}</span>
          <span>{movie.releaseYear}</span>
        </p>
      )}
      <span className="poster-grain absolute inset-0 opacity-50 mix-blend-multiply" />
    </div>
  );
}

/** Titles can only be measured once the font has loaded, so they appear a moment after the art. */
function useFittedTitle(title) {
  const [ready, setReady] = useState(() => document.fonts.check("800 100px 'Mona Sans Variable'"));
  useEffect(() => {
    if (ready) return;
    let active = true;
    document.fonts.load("800 100px 'Mona Sans Variable'").then(() => active && setReady(true));
    return () => {
      active = false;
    };
  }, [ready]);
  return ready ? fitTitle(title) : [];
}
