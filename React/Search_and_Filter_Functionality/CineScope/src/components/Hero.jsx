
import { Play, Info, Star } from "lucide-react";

export default function Hero({ movie, onDetails, onExplore }) {
  if (!movie) return null;

  return (
    <section
      className="hero"
      style={{
        backgroundImage: `linear-gradient(90deg, #101014 5%, rgba(16,16,20,.88) 40%, rgba(16,16,20,.2) 100%), linear-gradient(0deg, #101014 0%, transparent 45%), url(${movie.backdrop})`
      }}
    >
      <div className="hero-content">
        <span className="eyebrow"> <span className="live-dot" /> FEATURED MOVIE</span>

        <h1>{movie.title}</h1>

        <div className="hero-meta">
          <span className="rating"><Star size={16} fill="currentColor" /> {movie.rating}</span>
          <span>{movie.year}</span>
          <span>{movie.duration}</span>
          <span className="genre-tag">{movie.genre}</span>
        </div>

        <p>{movie.description}</p>

        <div className="hero-actions">
          <button className="primary-btn" onClick={() => onDetails(movie)}>
            <Play size={18} fill="currentColor" /> View Details
          </button>

          <button className="secondary-btn" onClick={onExplore}>
            <Info size={18} /> Explore Movies
          </button>
        </div>
      </div>

      <div className="hero-bottom-label">
        YOUR NEXT MOVIE NIGHT STARTS HERE
      </div>
    </section>
  );
}
