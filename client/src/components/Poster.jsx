import { useState } from "react";

/**
 * The poster image if there is a working link, otherwise a plain card with the title.
 * (Saturday: the plain card becomes a printed poster made from the title, genre and year.)
 */
export default function Poster({ movie, className = "" }) {
  const [broken, setBroken] = useState(false);
  const showImage = movie.posterUrl && !broken;

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-[3px] bg-surface ring-1 ring-text/10 ${className}`}
    >
      {showImage ? (
        <img
          src={movie.posterUrl}
          alt=""
          loading="lazy"
          onError={() => setBroken(true)}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col justify-end p-[8%]">
          <p className="text-[clamp(0.9rem,9cqw,1.6rem)] leading-none font-bold uppercase font-stretch-condensed text-balance">
            {movie.title}
          </p>
          {movie.releaseYear && <p className="mt-2 text-xs text-muted">{movie.releaseYear}</p>}
        </div>
      )}
    </div>
  );
}
