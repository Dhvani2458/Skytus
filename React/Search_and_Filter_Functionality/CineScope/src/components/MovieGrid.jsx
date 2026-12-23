
import { Film } from "lucide-react";
import MovieCard from "./MovieCard";

export default function MovieGrid({ movies, watchlist, onToggleWatchlist, onDetails }) {
  if (movies.length === 0) {
    return (
      <div className="empty-state">
        <Film size={42} />
        <h3>No movies found</h3>
        <p>Try changing your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="movie-grid">
      {movies.map(movie => (
        <MovieCard
          key={movie.id}
          movie={movie}
          isSaved={watchlist.some(item => item.id === movie.id)}
          onToggleWatchlist={onToggleWatchlist}
          onDetails={onDetails}
        />
      ))}
    </div>
  );
}
