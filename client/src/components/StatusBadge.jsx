import { Bookmark, CircleCheck, Eye } from "lucide-react";
import { STATUS_LABELS } from "../lib/movies.js";

const ICONS = { PLANNED: Bookmark, WATCHING: Eye, WATCHED: CircleCheck };

/** Status as an icon AND a word, so it does not depend on colour alone. */
export default function StatusBadge({ status }) {
  const Icon = ICONS[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted">
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2} />
      {STATUS_LABELS[status]}
    </span>
  );
}
