import {
  ChartColumn,
  CircleCheck,
  Clapperboard,
  Heart,
  LayoutDashboard,
  Plus,
  Bookmark,
} from "lucide-react";
import { Link, NavLink, Outlet } from "react-router";
import { buttonStyles } from "../lib/ui.js";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/movies", label: "All movies", icon: Clapperboard, end: true },
  { to: "/watchlist", label: "Watchlist", icon: Bookmark },
  { to: "/watched", label: "Watched", icon: CircleCheck },
  { to: "/favorites", label: "Favorites", icon: Heart },
  { to: "/statistics", label: "Statistics", icon: ChartColumn },
];

export default function Layout() {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[224px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-text focus:px-3 focus:py-2 focus:text-background"
      >
        Skip to content
      </a>

      {/* Desktop: sidebar. Phone: the same links as a bar at the bottom. */}
      <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-text/10 bg-background pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:h-dvh md:border-t-0 md:border-r md:px-4 md:py-7">
        <Link
          to="/"
          className="mb-9 hidden px-3 text-[22px] leading-none font-semibold tracking-tight font-stretch-expanded md:block"
        >
          Dusted
        </Link>
        <nav aria-label="Main">
          <ul className="grid grid-cols-6 md:grid-cols-1 md:gap-1">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-1 py-2 text-[11px] transition-colors duration-150 md:h-10 md:flex-row md:gap-3 md:rounded-md md:px-3 md:py-0 md:text-[15px] ${
                      isActive ? "text-text md:bg-surface" : "text-muted hover:text-text"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        aria-hidden="true"
                        className={`size-5 md:size-[18px] ${isActive ? "text-primary-text md:text-text" : ""}`}
                        strokeWidth={1.7}
                      />
                      {label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0 pb-24 md:pb-0">
        <div className="relative z-10 flex items-center justify-between gap-4 px-5 pt-5 sm:px-8 md:justify-end md:px-10">
          <Link to="/" className="text-xl font-semibold font-stretch-expanded md:hidden">
            Dusted
          </Link>
          <Link to="/movies/new" className={buttonStyles.quiet}>
            <Plus aria-hidden="true" />
            Add movie
          </Link>
        </div>
        <main id="main" className="px-5 pt-6 pb-16 sm:px-8 md:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
