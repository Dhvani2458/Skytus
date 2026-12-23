
import { Search, SlidersHorizontal, X } from "lucide-react";
import { genres } from "../data/movies";

export default function FilterPanel({
  filters,
  setFilters,
  search,
  setSearch,
  inputRef
}) {
  const updateFilter = (key, value) => {
    setFilters(previous => ({
      ...previous,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setSearch("");
    setFilters({
      genre: "All",
      year: "All",
      rating: "All",
      country: "All",
      type: "All"
    });
  };

  return (
    <div className="filter-panel">

      {/* Search */}
      <div className="search-box">
        <Search size={19} />

        <input
          ref={inputRef}
          type="text"
          placeholder="Search movies and dramas..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {search && (
          <button onClick={() => setSearch("")}>
            <X size={17} />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filter-heading">
        <SlidersHorizontal size={17} />
        <span>Filters</span>
      </div>

      <div className="filter-controls">

        <select
          value={filters.genre}
          onChange={e => updateFilter("genre", e.target.value)}
        >
          {genres.map(genre => (
            <option key={genre} value={genre}>
              {genre === "All" ? "All Genres" : genre}
            </option>
          ))}
        </select>

        <select
          value={filters.year}
          onChange={e => updateFilter("year", e.target.value)}
        >
          <option value="All">All Years</option>
          {Array.from({ length: 37 }, (_, i) => 2026 - i).map(year => (
            <option key={year} value={String(year)}>
              {year}
            </option>
          ))}
        </select>

        <select
          value={filters.rating}
          onChange={e => updateFilter("rating", e.target.value)}
        >
          <option value="All">Any Rating</option>
          <option value="6">6.0+ Rating</option>
          <option value="7">7.0+ Rating</option>
          <option value="8">8.0+ Rating</option>
          <option value="9">9.0+ Rating</option>
        </select>

        <select
          value={filters.country}
          onChange={e => updateFilter("country", e.target.value)}
        >
          <option value="All">All Countries</option>
          <option value="South Korea">South Korea</option>
          <option value="China">China</option>
          <option value="Japan">Japan</option>
          <option value="Thailand">Thailand</option>
          <option value="India">India</option>
          <option value="United States">United States</option>
          <option value="United Kingdom">United Kingdom</option>
        </select>

        <select
          value={filters.type}
          onChange={e => updateFilter("type", e.target.value)}
        >
          <option value="All">Movies & Series</option>
          <option value="Movie">Movies</option>
          <option value="Drama">Dramas</option>
          <option value="TV Series">TV Series</option>
          <option value="Anime">Anime</option>
        </select>

        <button className="clear-btn" onClick={clearFilters}>
          Clear all
        </button>

      </div>
    </div>
  );
}
