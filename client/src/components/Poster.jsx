import { useEffect, useId, useState } from "react";
import { fitTitle } from "../posters/fitTitle.js";
import { designPoster } from "../posters/motifs.js";

/** The poster image if its link works, otherwise a poster printed from the title, genre and year. */
export default function Poster({ movie, className = "", children }) {
  // Remember WHICH link failed, so a corrected link gets a new chance.
  const [brokenUrl, setBrokenUrl] = useState(null);
  const showImage = movie.posterUrl && movie.posterUrl !== brokenUrl;

  return (
    <div
      className={`@container relative aspect-[2/3] overflow-hidden rounded-[3px] bg-surface ${className}`}
    >
      {showImage ? (
        <img
          src={movie.posterUrl}
          alt=""
          loading="lazy"
          onError={() => setBrokenUrl(movie.posterUrl)}
          className="size-full object-cover"
        />
      ) : (
        <PrintedPoster movie={movie} />
      )}
      {children}
    </div>
  );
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
