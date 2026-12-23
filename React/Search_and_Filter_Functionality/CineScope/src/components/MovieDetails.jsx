
import { X, Star, Play, Bookmark, BookmarkCheck, Clock, Calendar } from "lucide-react";

export default function MovieDetails({ movie, onClose, isSaved, onToggleWatchlist }) {
  if (!movie) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="details-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={22} />
        </button>

        <div
          className="details-backdrop"
          style={{ backgroundImage: `linear-gradient(0deg, #17171f, transparent), url(${movie.backdrop})` }}
        />

        <div className="details-body">
          <div className="details-poster">
            <img src={movie.poster} alt={movie.title} />
          </div>

          <div className="details-info">
            <span className="eyebrow">MOVIE DETAILS</span>
            <h2>{movie.title}</h2>

            <div className="details-meta">
              <span className="rating"><Star size={15} fill="currentColor" /> {movie.rating}/10</span>
              <span><Calendar size={15} /> {movie.year}</span>
              <span><Clock size={15} /> {movie.duration}</span>
            </div>

            <span className="genre-tag">{movie.genre}</span>

            <h4>Overview</h4>
            <p>{movie.description}</p>

            <div className="details-actions">
              <a
                className="primary-btn"
                href={movie.trailer}
                target="_blank"
                rel="noreferrer"
              >
                <Play size={17} fill="currentColor" /> Watch Trailer
              </a>

              <button className="secondary-btn" onClick={() => onToggleWatchlist(movie)}>
                {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                {isSaved ? "Saved" : "Add to Watchlist"}
              </button>
            </div>

            <p className="provider-note">
              Streaming availability and legal free viewing options will be added when TMDB is connected.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
