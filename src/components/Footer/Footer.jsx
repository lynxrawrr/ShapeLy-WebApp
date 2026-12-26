import { Link } from "react-router-dom";
import s from "./Footer.module.scss";

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={`container ${s.inner}`}>
        <div className={s.left}>
          <span className={s.brand}>
            ShapeLy<span className={s.dot}>.</span>
          </span>
          <span className={s.sep} aria-hidden="true">
            ·
          </span>
          <span className={s.tagline}>Ruang Belajar Geometri 3D</span>
        </div>

        <nav className={s.right} aria-label="Tautan footer">
          <Link to="/shapes" onClick={() => window.scrollTo(0, 0)}>
            Katalog
          </Link>
          <Link to="/about" onClick={() => window.scrollTo(0, 0)}>
            Tentang
          </Link>
          <a
            href="https://github.com/lynxrawrr"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <span className={s.sep} aria-hidden="true">
            |
          </span>
          <span className={s.copyright}>© 2026 lynxrawrr</span>
        </nav>
      </div>
    </footer>
  );
}
