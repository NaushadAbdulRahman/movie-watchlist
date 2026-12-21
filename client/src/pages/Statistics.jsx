import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import PageHeader from "../components/PageHeader.jsx";
import { LoadError, Message } from "../components/States.jsx";
import { useApi } from "../hooks/useApi.js";
import { moviesApi } from "../lib/api.js";

const AXIS = { stroke: "#a9b4c6", fontSize: 12, tickLine: false, axisLine: false };
const TOOLTIP = {
  cursor: { fill: "rgb(249 250 251 / 0.06)" },
  contentStyle: {
    background: "#101827",
    border: "1px solid rgb(249 250 251 / 0.15)",
    borderRadius: 6,
  },
  labelStyle: { color: "#f9fafb" },
  itemStyle: { color: "#f9fafb" },
};

const monthLabel = (month) => {
  const [year, number] = month.split("-").map(Number);
  return new Date(year, number - 1, 1).toLocaleDateString("en-GB", { month: "short" });
};

export default function Statistics() {
  const {
    data: stats,
    error,
    loading,
    reload,
  } = useApi((signal) => moviesApi.statistics({ signal }), "statistics");

  if (error) return <LoadError error={error} onRetry={reload} />;
  if (loading)
    return (
      <p role="status" className="text-muted">
        Working out your statistics
      </p>
    );
  if (stats.totalMovies === 0) {
    return <Message title="No statistics yet">Add some movies and mark a few as watched.</Message>;
  }

  const hours = Math.floor(stats.totalWatchMinutes / 60);
  const activity = stats.viewingActivity.map((row) => ({ ...row, label: monthLabel(row.month) }));

  return (
    <>
      <PageHeader title="Statistics" description="What your collection says about your viewing" />

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Total
          label="Total watch time"
          value={`${hours} h ${stats.totalWatchMinutes % 60} min`}
          note={
            stats.watchedWithoutDuration
              ? `${stats.watchedWithoutDuration} watched titles have no duration`
              : null
          }
        />
        <Total label="Movies and shows watched" value={stats.watchedCount} />
        <Total label="Average rating" value={stats.averageRating ?? "None yet"} rating />
        <Total label="Favorites" value={stats.favoriteCount} />
      </section>

      <div className="mt-10 grid gap-10 xl:grid-cols-2">
        <Chart title="Watched per month" description="The last 12 months">
          <BarChart data={activity} margin={{ left: -24, right: 8 }}>
            <CartesianGrid vertical={false} stroke="rgb(249 250 251 / 0.08)" />
            <XAxis dataKey="label" {...AXIS} />
            <YAxis allowDecimals={false} {...AXIS} />
            <Tooltip {...TOOLTIP} formatter={(value) => [value, "Watched"]} />
            <Bar dataKey="count" fill="#e50914" radius={[3, 3, 0, 0]} maxBarSize={36} />
          </BarChart>
        </Chart>

        <Chart
          title="What you watch and what you save"
          description={describeGap(stats.genreDistribution)}
          height={Math.max(260, stats.genreDistribution.length * 34)}
        >
          <BarChart
            data={stats.genreDistribution}
            layout="vertical"
            margin={{ left: 8, right: 16 }}
          >
            <XAxis type="number" allowDecimals={false} {...AXIS} />
            <YAxis type="category" dataKey="genre" width={92} {...AXIS} />
            <Tooltip {...TOOLTIP} />
            <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 13 }} />
            <Bar dataKey="watched" name="Watched" stackId="genre" fill="#f9fafb" maxBarSize={20} />
            <Bar
              dataKey="waiting"
              name="Waiting"
              stackId="genre"
              fill="#b9af9b"
              fillOpacity={0.45}
              radius={[0, 3, 3, 0]}
              maxBarSize={20}
            />
          </BarChart>
        </Chart>
      </div>
    </>
  );
}

function Total({ label, value, note, rating = false }) {
  return (
    <div className="rounded-md bg-surface px-5 pt-5 pb-4">
      <p
        className={`text-3xl leading-none font-semibold tracking-tight tabular-nums font-stretch-expanded ${rating ? "text-rating" : ""}`}
      >
        {value}
      </p>
      <p className="mt-2.5 text-sm text-muted">{label}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

function Chart({ title, description, height = 280, children }) {
  return (
    <figure>
      <figcaption className="mb-4">
        <span className="block text-xl font-semibold">{title}</span>
        <span className="text-sm text-muted">{description}</span>
      </figcaption>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

/** One plain sentence about the genre that is saved more often than it is watched. */
function describeGap(genres) {
  const gap = genres
    .filter((row) => row.waiting > row.watched)
    .sort((a, b) => b.waiting - b.watched - (a.waiting - a.watched))[0];
  return gap
    ? `You save ${gap.genre} more than you watch it: ${gap.waiting} waiting, ${gap.watched} watched`
    : "Every genre in your collection";
}
