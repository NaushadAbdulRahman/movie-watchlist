import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import Layout from "./components/Layout.jsx";
import AddMovie from "./pages/AddMovie.jsx";
import AllMovies from "./pages/AllMovies.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import EditMovie from "./pages/EditMovie.jsx";
import Favorites from "./pages/Favorites.jsx";
import MovieDetails from "./pages/MovieDetails.jsx";
import NotFound from "./pages/NotFound.jsx";
import Watched from "./pages/Watched.jsx";
import Watchlist from "./pages/Watchlist.jsx";

// The chart library is large, so it loads only when someone opens Statistics.
const Statistics = lazy(() => import("./pages/Statistics.jsx"));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="movies" element={<AllMovies />} />
          <Route path="movies/new" element={<AddMovie />} />
          <Route path="movies/:id" element={<MovieDetails />} />
          <Route path="movies/:id/edit" element={<EditMovie />} />
          <Route path="watchlist" element={<Watchlist />} />
          <Route path="watched" element={<Watched />} />
          <Route path="favorites" element={<Favorites />} />
          <Route
            path="statistics"
            element={
              <Suspense
                fallback={
                  <p role="status" className="text-muted">
                    Loading charts
                  </p>
                }
              >
                <Statistics />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
