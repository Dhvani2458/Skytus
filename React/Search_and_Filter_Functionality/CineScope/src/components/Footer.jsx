
import { Film } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Film size={22} />
          <span>
            Cine<span className="brand-accent">Scope</span>
          </span>
        </div>

        <p>Discover movies. Find your next favourite.</p>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CineScope. Educational project.</span>
          <span>Movie data and images will be powered by TMDB.</span>
        </div>
      </div>
    </footer>
  );
}
