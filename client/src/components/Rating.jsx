import { Star } from "lucide-react";

export default function Rating({ value, className = "" }) {
  if (!value) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 text-sm text-rating tabular-nums ${className}`}
    >
      <Star aria-hidden="true" className="size-3.5 fill-current" />
      {value}
      <span className="sr-only">out of 10</span>
      <span aria-hidden="true" className="text-rating/60">
        /10
      </span>
    </span>
  );
}
