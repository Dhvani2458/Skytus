
import { Film, Search, Bookmark, Home } from "lucide-react";

export default function Navbar({ activeTab, setActiveTab, watchlistCount, onSearchClick }) {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <button className="brand" onClick={() => setActiveTab("Home")}>
          <span className="brand-icon"><Film size={23} /></span>
          Cine<span>Scope</span>
        </button>

        <div className="nav-links">
          <button
            className={activeTab === "Home" ? "nav-link active" : "nav-link"}
            onClick={() => setActiveTab("Home")}
          >
            <Home size={17} /> Home
          </button>

          <button
            className={activeTab === "Explore" ? "nav-link active" : "nav-link"}
            onClick={() => setActiveTab("Explore")}
          >
            Explore
          </button>

          <button
            className={activeTab === "Watchlist" ? "nav-link active" : "nav-link"}
            onClick={() => setActiveTab("Watchlist")}
          >
            <Bookmark size={17} /> Watchlist
            <span className="watch-count">{watchlistCount}</span>
          </button>
        </div>

        <button className="nav-search" onClick={onSearchClick} aria-label="Search movies">
          <Search size={20} />
        </button>
      </div>
    </nav>
  );
}
