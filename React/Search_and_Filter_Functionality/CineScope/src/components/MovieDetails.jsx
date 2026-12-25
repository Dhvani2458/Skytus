
import { useEffect, useState } from "react";
import {
  X,
  Star,
  Play,
  Bookmark,
  BookmarkCheck,
  Clock,
  Calendar,
  User,
  Tv,
  Film,
  ExternalLink,
} from "lucide-react";

import {
  getMovieDetails,
  getTVDetails,
  getCredits,
  getVideos,
  getWatchProviders,
} from "../services/tmdb";

export default function MovieDetails({
  movie,
  onClose,
  isSaved,
  onToggleWatchlist,
}) {
  const [details, setDetails] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailer, setTrailer] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!movie) return;

    let cancelled = false;

    async function loadDetails() {
      try {
        setLoading(true);
        setError("");

        const type = movie.mediaType === "tv" ? "tv" : "movie";

        const [detailsData, creditsData, videosData, providersData] =
          await Promise.all([
            type === "movie"
              ? getMovieDetails(movie.tmdbId)
              : getTVDetails(movie.tmdbId),
            getCredits(movie.tmdbId, type),
            getVideos(movie.tmdbId, type),
            getWatchProviders(movie.tmdbId, type),
          ]);

        if (cancelled) return;

        setDetails(detailsData);
        setCast((creditsData.cast || []).slice(0, 8));

        const officialTrailer = (videosData.results || []).find(
          (video) =>
            video.site === "YouTube" &&
            video.type === "Trailer" &&
            video.official
        );

        const anyTrailer = (videosData.results || []).find(
          (video) =>
            video.site === "YouTube" &&
            ["Trailer", "Teaser"].includes(video.type)
        );

        setTrailer(
          officialTrailer || anyTrailer
            ? `https://www.youtube.com/watch?v=${(officialTrailer || anyTrailer).key
            }`
            : ""
        );

        const indiaProviders = providersData.results?.IN;

        setProviders(
          indiaProviders
            ? [
              ...(indiaProviders.flatrate || []),
              ...(indiaProviders.free || []),
              ...(indiaProviders.ads || []),
            ].filter(
              (provider, index, array) =>
                array.findIndex((item) => item.provider_id === provider.provider_id) === index
            )
            : []
        );
      } catch (err) {
        console.error("Movie details error:", err);
        if (!cancelled) {
          setError("Unable to load additional details. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDetails();

    return () => {
      cancelled = true;
    };
  }, [movie]);

  if (!movie) return null;

  const runtime = details?.runtime
    ? `${details.runtime} min`
    : details?.episode_run_time?.length
      ? `${details.episode_run_time[0]} min/episode`
      : movie.duration;

  const genres = details?.genres?.map((genre) => genre.name).join(", ");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="details-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={22} />
        </button>

        <div
          className="details-backdrop"
          style={{
            backgroundImage: `linear-gradient(0deg, #17171f, transparent), url(${movie.backdrop})`,
          }}
        />

        <div className="details-body">
          <div className="details-poster">
            <img
              src={movie.poster || "/placeholder.png"}
              alt={movie.title}
            />
          </div>

          <div className="details-info">
            <span className="eyebrow">
              {movie.mediaType === "tv" ? "TV SERIES DETAILS" : "MOVIE DETAILS"}
            </span>

            <h2>{details?.title || details?.name || movie.title}</h2>

            <div className="details-meta">
              <span className="rating">
                <Star size={15} fill="currentColor" />
                {Number(details?.vote_average ?? movie.rating).toFixed(1)}/10
              </span>

              <span>
                <Calendar size={15} />
                {movie.year || "Year unavailable"}
              </span>

              <span>
                {movie.mediaType === "tv" ? (
                  <Tv size={15} />
                ) : (
                  <Clock size={15} />
                )}
                {runtime}
              </span>
            </div>

            <span className="genre-tag">
              {genres || movie.genre}
            </span>

            <h4>Overview</h4>
            <p>
              {details?.overview ||
                movie.description ||
                "No description available."}
            </p>

            {loading && <p>Loading additional information...</p>}

            {error && <p className="error-message">{error}</p>}


            <div className="details-actions">
              {trailer && (
                <button
                  className="primary-btn"
                  onClick={() => setShowTrailer(true)}
                >
                  <Play size={17} fill="currentColor" />
                  Watch Trailer
                </button>
              )}

              <button
                className="secondary-btn"
                onClick={() => onToggleWatchlist(movie)}
              >
                {isSaved ? (
                  <BookmarkCheck size={17} />
                ) : (
                  <Bookmark size={17} />
                )}
                {isSaved ? "Saved" : "Add to Watchlist"}
              </button>
            </div>

            {showTrailer && trailer && (
                <div className="trailer-overlay">
                  <div className="trailer-container">
                    <button
                      className="modal-close"
                      onClick={() => setShowTrailer(false)}
                    >
                      <X size={22} />
                    </button>

                    <iframe
                      src={`${trailer.replace("watch?v=", "embed/")}?autoplay=1`}
                      title={`${movie.title} trailer`}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}


            {cast.length > 0 && (
              <div className="extra-details">
                <h4>
                  <User size={17} /> Top Cast
                </h4>

                <div className="cast-list">
                  {cast.map((person) => (
                    <span key={person.id} className="cast-item">
                      {person.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="extra-details">
              <h4>
                <Film size={17} /> Where to Watch in India
              </h4>

              {providers.length > 0 ? (
                <div className="provider-list">
                  {providers.map((provider) => (
                    <span
                      className="provider-item"
                      key={provider.provider_id}
                    >
                      {provider.logo_path && (
                        <img
                          src={`https://image.tmdb.org/t/p/w92${provider.logo_path}`}
                          alt=""
                        />
                      )}
                      {provider.provider_name}
                    </span>
                  ))}
                </div>
              ) : (
                <p>
                  No streaming providers are currently listed for India.
                </p>
              )}

              {details?.homepage && (
                <a
                  className="provider-link"
                  href={details.homepage}
                  target="_blank"
                  rel="noreferrer"
                >
                  Official Website <ExternalLink size={14} />
                </a>
              )}
            </div>

            <p className="provider-note">
              Streaming availability may change. Check the provider for
              current availability and viewing terms.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
