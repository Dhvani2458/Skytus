
const BASE_URL = "https://api.themoviedb.org/3";

const TOKEN = import.meta.env.VITE_TMDB_TOKEN;

export const IMAGE_URL = "https://image.tmdb.org/t/p/";

export async function tmdbFetch(endpoint) {
  if (!TOKEN) {
    throw new Error("TMDB token is missing. Check your .env file.");
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  if (!response.ok) {
    throw new Error(`TMDB API Error: ${response.status}`);
  }

  return response.json();
}

// Get popular movies
export const getPopularMovies = () =>
  tmdbFetch("/movie/popular?language=en-US&page=1");

// Get trending movies
export const getTrendingMovies = () =>
  tmdbFetch("/trending/movie/week?language=en-US");

// Get popular TV shows
export const getPopularTV = () =>
  tmdbFetch("/tv/popular?language=en-US&page=1");

// Get movie genres
export const getMovieGenres = () =>
  tmdbFetch("/genre/movie/list?language=en-US");

// Get TV genres
export const getTVGenres = () =>
  tmdbFetch("/genre/tv/list?language=en-US");

// Search movies
export const searchMovies = (query) =>
  tmdbFetch(
    `/search/movie?query=${encodeURIComponent(query)}&include_adult=false&language=en-US`
  );

// Search TV dramas and series
export const searchTV = (query) =>
  tmdbFetch(
    `/search/tv?query=${encodeURIComponent(query)}&language=en-US`
  );

// Discover movies by language
export const discoverMovies = (language = "", page = 1) => {
  const params = new URLSearchParams({
    include_adult: "false",
    language: "en-US",
    sort_by: "popularity.desc",
    page: String(page),
  });

  if (language) {
    params.set("with_original_language", language);
  }

  return tmdbFetch(`/discover/movie?${params.toString()}`);
};

// Discover TV shows by language
export const discoverTV = (language = "", page = 1) => {
  const params = new URLSearchParams({
    language: "en-US",
    sort_by: "popularity.desc",
    page: String(page),
  });

  if (language) {
    params.set("with_original_language", language);
  }

  return tmdbFetch(`/discover/tv?${params.toString()}`);
};

// Get movie details
export const getMovieDetails = (id) =>
  tmdbFetch(`/movie/${id}?language=en-US`);

// Get TV show details
export const getTVDetails = (id) =>
  tmdbFetch(`/tv/${id}?language=en-US`);

// Get trailers
export const getVideos = (id, type = "movie") =>
  tmdbFetch(`/${type}/${id}/videos?language=en-US`);

// Get cast details
export const getCredits = (id, type = "movie") =>
  tmdbFetch(`/${type}/${id}/credits?language=en-US`);

// Get legal streaming providers
export const getWatchProviders = (id, type = "movie") =>
  tmdbFetch(`/${type}/${id}/watch/providers`);
