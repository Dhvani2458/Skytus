import { useEffect, useMemo, useRef, useState } from "react";
import { TrendingUp, Sparkles, Bookmark } from "lucide-react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import FilterPanel from "./components/FilterPanel";
import MovieGrid from "./components/MovieGrid";
import MovieDetails from "./components/MovieDetails";
import Footer from "./components/Footer";

import {
  getTrendingMovies,
  getPopularMovies,
  getPopularTV,
  getMovieGenres,
  getTVGenres,
  discoverMovies,
  discoverTV,
  searchMovies,
  searchTV,
  IMAGE_URL
} from "./services/tmdb";

import "./App.css";

const initialFilters = {
  genre: "All",
  year: "All",
  rating: "All",
  country: "All",
  type: "All"
};

const languageCountries = {
  ko: "South Korea",
  zh: "China",
  ja: "Japan",
  th: "Thailand",
  hi: "India",
  en: "United States"
};

function formatMovie(item, kind, movieGenres, tvGenres) {
  const isMovie = kind === "movie";
  const genreList = isMovie ? movieGenres : tvGenres;

  const genreNames = (item.genre_ids || [])
    .map(id => genreList.find(genre => genre.id === id)?.name)
    .filter(Boolean);

  const language = item.original_language || "";
  const countryCode = isMovie
    ? languageCountries[language] || item.origin_country?.[0] || "International"
    : item.origin_country?.[0] === "KR"
      ? "South Korea"
      : item.origin_country?.[0] === "CN"
        ? "China"
        : item.origin_country?.[0] === "JP"
          ? "Japan"
          : item.origin_country?.[0] === "TH"
            ? "Thailand"
            : languageCountries[language] || "International";

  const title = item.title || item.name || item.original_name || "Untitled";

  const isAnime =
    language === "ja" &&
    genreNames.includes("Animation");

  return {
    id: `${kind}-${item.id}`,
    tmdbId: item.id,
    mediaType: kind,
    title,
    year: Number(
      (item.release_date || item.first_air_date || "").slice(0, 4)
    ) || 0,
    rating: Number(item.vote_average || 0),
    genre: genreNames[0] || "Drama",
    genres: genreNames,
    type: isMovie ? "Movie" : isAnime ? "Anime" : "Drama",
    country: countryCode,
    language,
    duration: isMovie ? "Movie" : "TV Series",
    description: item.overview || "No description available.",
    poster: item.poster_path
      ? `${IMAGE_URL}w500${item.poster_path}`
      : "",
    backdrop: item.backdrop_path
      ? `${IMAGE_URL}original${item.backdrop_path}`
      : "",
    trailer: ""
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("Home");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [selectedMovie, setSelectedMovie] = useState(null);

  const [movies, setMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  // Load movies, TV shows and international content
  useEffect(() => {
    let cancelled = false;

    async function loadContent() {
      try {
        setLoading(true);
        setError("");

        const [
          trending,
          popularMovies,
          popularTV,
          movieGenreData,
          tvGenreData,
          koreanTV,
          chineseTV,
          japaneseTV,
          thaiTV,
          indianMovies,
          koreanMovies,
          chineseMovies,
          japaneseMovies,
          thaiMovies
        ] = await Promise.all([
          getTrendingMovies(),
          getPopularMovies(),
          getPopularTV(),
          getMovieGenres(),
          getTVGenres(),
          discoverTV("ko"),
          discoverTV("zh"),
          discoverTV("ja"),
          discoverTV("th"),
          discoverMovies("hi"),
          discoverMovies("ko"),
          discoverMovies("zh"),
          discoverMovies("ja"),
          discoverMovies("th")
        ]);

        if (cancelled) return;

        const movieGenres = movieGenreData.genres || [];
        const tvGenres = tvGenreData.genres || [];

        const allMovies = [
          ...(popularMovies.results || []).map(item =>
            formatMovie(item, "movie", movieGenres, tvGenres)
          ),
          ...(popularTV.results || []).map(item =>
            formatMovie(item, "tv", movieGenres, tvGenres)
          ),
          ...(koreanTV.results || []).map(item =>
            formatMovie(item, "tv", movieGenres, tvGenres)
          ),
          ...(chineseTV.results || []).map(item =>
            formatMovie(item, "tv", movieGenres, tvGenres)
          ),
          ...(japaneseTV.results || []).map(item =>
            formatMovie(item, "tv", movieGenres, tvGenres)
          ),
          ...(thaiTV.results || []).map(item =>
            formatMovie(item, "tv", movieGenres, tvGenres)
          ),
          ...(indianMovies.results || []).map(item =>
            formatMovie(item, "movie", movieGenres, tvGenres)
          ),
          ...(koreanMovies.results || []).map(item =>
            formatMovie(item, "movie", movieGenres, tvGenres)
          ),
          ...(chineseMovies.results || []).map(item =>
            formatMovie(item, "movie", movieGenres, tvGenres)
          ),
          ...(japaneseMovies.results || []).map(item =>
            formatMovie(item, "movie", movieGenres, tvGenres)
          ),
          ...(thaiMovies.results || []).map(item =>
            formatMovie(item, "movie", movieGenres, tvGenres)
          )
        ];

        // Remove duplicates
        const uniqueMovies = Array.from(
          new Map(allMovies.map(item => [item.id, item])).values()
        );

        const formattedTrending = (trending.results || []).map(item =>
  formatMovie(item, "movie", movieGenres, tvGenres)
);

        setMovies(uniqueMovies);
        setTrendingMovies(formattedTrending);
      } catch (err) {
        if (!cancelled) {
          console.error("TMDB loading error:", err);
          setError(err.message || "Unable to load TMDB content.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadContent();

    return () => {
      cancelled = true;
    };
  }, []);

  // Search TMDB when a user enters a search term
  useEffect(() => {
    if (!search.trim() || activeTab === "Watchlist") return;

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const [movieResults, tvResults] = await Promise.all([
          searchMovies(search.trim()),
          searchTV(search.trim())
        ]);

        if (cancelled) return;

        const movieGenreData = await getMovieGenres();
        const tvGenreData = await getTVGenres();

        const movieGenres = movieGenreData.genres || [];
        const tvGenres = tvGenreData.genres || [];

        const results = [
          ...(movieResults.results || []).map(item =>
            formatMovie(item, "movie", movieGenres, tvGenres)
          ),
          ...(tvResults.results || []).map(item =>
            formatMovie(item, "tv", movieGenres, tvGenres)
          )
        ];

        setMovies(previous => {
          const existing = new Map(previous.map(item => [item.id, item]));
          results.forEach(item => existing.set(item.id, item));
          return Array.from(existing.values());
        });
      } catch (err) {
        console.error("TMDB search error:", err);
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, activeTab]);

  const toggleWatchlist = movie => {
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
      return watchlist;
    }

    if (search.trim()) {
      result = result.filter(movie =>
        movie.title.toLowerCase().includes(search.toLowerCase().trim())
      );
    }

    if (filters.genre !== "All") {
      result = result.filter(movie =>
        movie.genres?.includes(filters.genre) || movie.genre === filters.genre
      );
    }

    if (filters.year !== "All") {
      result = result.filter(movie =>
        movie.year === Number(filters.year)
      );
    }

    if (filters.rating !== "All") {
      result = result.filter(movie =>
        movie.rating >= Number(filters.rating)
      );
    }

    if (filters.country !== "All") {
      result = result.filter(movie =>
        movie.country === filters.country
      );
    }

    if (filters.type !== "All") {
      result = result.filter(movie =>
        movie.type === filters.type
      );
    }

    return result;
  }, [activeTab, search, filters, movies, watchlist]);

  const openExplore = () => {
    setActiveTab("Explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSearch = () => {
    setActiveTab("Explore");
    setTimeout(() => searchRef.current?.focus(), 100);
  };

  const isSaved = selectedMovie
    ? watchlist.some(item => item.id === selectedMovie.id)
    : false;

  const featuredMovie = trendingMovies[0] || movies[0];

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
            {featuredMovie && (
              <Hero
                movie={featuredMovie}
                onDetails={setSelectedMovie}
                onExplore={openExplore}
              />
            )}

            <section className="content-section">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">
                    <TrendingUp size={15} /> POPULAR RIGHT NOW
                  </span>
                  <h2>Trending Movies</h2>
                  <p>Stories everyone is talking about.</p>
                </div>

                <button className="text-link" onClick={openExplore}>
                  Explore all titles →
                </button>
              </div>

              {loading ? (
                <p>Loading movies and dramas...</p>
              ) : (
                <MovieGrid
                  movies={trendingMovies.slice(0, 6)}
                  watchlist={watchlist}
                  onToggleWatchlist={toggleWatchlist}
                  onDetails={setSelectedMovie}
                />
              )}
            </section>

            <section className="discover-banner">
              <div className="discover-icon">
                <Sparkles size={25} />
              </div>
              <div>
                <span className="section-kicker">YOUR MOVIE JOURNEY</span>
                <h2>Not sure what to watch next?</h2>
                <p>
                  Explore movies and dramas from Korea, China, Japan,
                  Thailand, India and around the world.
                </p>
              </div>
              <button className="primary-btn" onClick={openExplore}>
                Discover Now
              </button>
            </section>
          </>
        )}

        {activeTab === "Explore" && (
          <section className="content-section page-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">
                  <Sparkles size={15} /> FIND YOUR NEXT FAVOURITE
                </span>
                <h2>Explore Movies & Dramas</h2>
                <p>
                  Discover movies, K-Dramas, C-Dramas, J-Dramas,
                  Thai dramas and more.
                </p>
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
              <span>
                {filteredMovies.length} titles found
              </span>
            </div>

            {loading && movies.length === 0 ? (
              <p>Loading international movies and dramas...</p>
            ) : error ? (
              <p className="error-message">{error}</p>
            ) : (
              <MovieGrid
                movies={filteredMovies}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                onDetails={setSelectedMovie}
              />
            )}
          </section>
        )}

        {activeTab === "Watchlist" && (
          <section className="content-section page-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">
                  <Bookmark size={15} /> YOUR COLLECTION
                </span>
                <h2>My Watchlist</h2>
                <p>Movies and dramas you've saved for later.</p>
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
