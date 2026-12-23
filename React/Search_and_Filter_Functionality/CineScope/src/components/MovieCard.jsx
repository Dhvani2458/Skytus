
import { Star, Bookmark, BookmarkCheck } from "lucide-react";

export default function MovieCard({ movie, isSaved, onToggleWatchlist, onDetails }) {
  return (
    <article className="movie-card">
      <div className="poster-wrap" onClick={() => onDetails(movie)}>
        <img
          src={movie.poster}
          alt={`${movie.title} poster`}
          className="movie-poster"
          loading="lazy"
          onError={e => { e.currentTarget.src = "https://placehold.co/500x750/191923/ffffff?text=No+Poster"; }}
        />

        <div className="poster-overlay">
          <span className="view-details">View Details</span>
        </div>

        <span className="card-rating">
          <Star size={13} fill="currentColor" /> {movie.rating}
        </span>
      </div>

      <button
        className={isSaved ? "save-btn saved" : "save-btn"}
        onClick={() => onToggleWatchlist(movie)}
        aria-label={isSaved ? "Remove from watchlist" : "Add to watchlist"}
        title={isSaved ? "Remove from watchlist" : "Add to watchlist"}
      >
        {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
      </button>

      <div className="movie-info" onClick={() => onDetails(movie)}>
        <h3>{movie.title}</h3>
        <div className="movie-subtitle">
          <span>{movie.year}</span>
          <span className="dot-separator">•</span>
          <span>{movie.genre}</span>
        </div>
      </div>
    </article>
  );
}
