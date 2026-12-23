
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, TrendingUp, Sparkles, Bookmark } from "lucide-react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import FilterPanel from "./components/FilterPanel";
import MovieGrid from "./components/MovieGrid";
import MovieDetails from "./components/MovieDetails";
import Footer from "./components/Footer";

import { movies } from "./data/movies";
import "./App.css";

const initialFilters = {
  genre: "All",
  year: "All",
  rating: "All",
  country: "All",
  type: "All"
};

export default function App() {
  const [activeTab, setActiveTab] = useState("Home");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [selectedMovie, setSelectedMovie] = useState(null);

  const [watchlist, setWatchlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cinescope-watchlist")) || [];
    } catch {
      return [];
    }
  });

  const searchRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("cinescope-watchlist", JSON.stringify(watchlist));
  }, [watchlist]);

  const toggleWatchlist = (movie) => {
    setWatchlist(previous => {
      const exists = previous.some(item => item.id === movie.id);

      return exists
        ? previous.filter(item => item.id !== movie.id)
        : [...previous, movie];
    });
  };

  const filteredMovies = useMemo(() => {
    let result = [...movies];

    if (activeTab === "Watchlist") {
      result = result.filter(movie =>
        watchlist.some(item => item.id === movie.id)
      );
    }

    if (activeTab !== "Watchlist") {
      if (search.trim()) {
        result = result.filter(movie =>
          movie.title.toLowerCase().includes(search.toLowerCase().trim())
        );
      }

      if (filters.genre !== "All") {
        result = result.filter(movie => movie.genre === filters.genre);
      }

      if (filters.year !== "All") {
        result = result.filter(movie => movie.year === Number(filters.year));
      }

      if (filters.rating !== "All") {
        result = result.filter(movie => movie.rating >= Number(filters.rating));
      }

      if (filters.country !== "All") {
        result = result.filter(movie => movie.country === filters.country);
      }

      if (filters.type !== "All") {
        result = result.filter(movie => movie.type === filters.type);
      }
    }

    return result;
  }, [activeTab, search, filters, watchlist]);

  const openExplore = () => {
    setActiveTab("Explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSearch = () => {
    setActiveTab("Explore");
    setTimeout(() => {
      searchRef.current?.focus();
    }, 100);
  };

  const isSaved = selectedMovie
    ? watchlist.some(item => item.id === selectedMovie.id)
    : false;

  return (
    <div className="app">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        watchlistCount={watchlist.length}
        onSearchClick={openSearch}
      />

      <main>
        {activeTab === "Home" && (
          <>
            <Hero
              movie={movies[0]}
              onDetails={setSelectedMovie}
              onExplore={openExplore}
            />

            <section className="content-section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker"><TrendingUp size={15} /> POPULAR RIGHT NOW</span>
                  <h2>Trending Movies</h2>
                  <p>Stories everyone is talking about.</p>
                </div>

                <button className="text-link" onClick={openExplore}>
                  Explore all movies →
                </button>
              </div>

              <MovieGrid
                movies={movies.slice(0, 6)}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                onDetails={setSelectedMovie}
              />
            </section>

            <section className="discover-banner">
              <div className="discover-icon"><Sparkles size={25} /></div>
              <div>
                <span className="section-kicker">YOUR MOVIE JOURNEY</span>
                <h2>Not sure what to watch next?</h2>
                <p>Explore movies across different genres and find your next favourite.</p>
              </div>
              <button className="primary-btn" onClick={openExplore}>Discover Movies</button>
            </section>
          </>
        )}

        {activeTab === "Explore" && (
          <section className="content-section page-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker"><Sparkles size={15} /> FIND YOUR NEXT FAVOURITE</span>
                <h2>Explore Movies</h2>
                <p>Search, filter, and discover something worth watching.</p>
              </div>
            </div>

            <div className="explore-search-anchor">
              <FilterPanel
                search={search}
                setSearch={setSearch}
                filters={filters}
                setFilters={setFilters}
                inputRef={searchRef}
              />
            </div>

            <div className="results-heading">
              <h3>Discover Collection</h3>
              <span>{filteredMovies.length} movies found</span>
            </div>

            <MovieGrid
              movies={filteredMovies}
              watchlist={watchlist}
              onToggleWatchlist={toggleWatchlist}
              onDetails={setSelectedMovie}
            />
          </section>
        )}

        {activeTab === "Watchlist" && (
          <section className="content-section page-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker"><Bookmark size={15} /> YOUR COLLECTION</span>
                <h2>My Watchlist</h2>
                <p>Movies you've saved for later.</p>
              </div>
            </div>

            <MovieGrid
              movies={filteredMovies}
              watchlist={watchlist}
              onToggleWatchlist={toggleWatchlist}
              onDetails={setSelectedMovie}
            />
          </section>
        )}
      </main>

      <Footer />

      <MovieDetails
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
        isSaved={isSaved}
        onToggleWatchlist={toggleWatchlist}
      />
    </div>
  );
}
