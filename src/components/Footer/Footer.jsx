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

        <div className={s.right}>
          <a
            href="https://github.com/lynxrawrr"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <span className={s.sep} aria-hidden="true">
            ·
          </span>
          <span className={s.copyright}>© 2026 lynxrawrr</span>
        </div>
      </div>
    </footer>
  );
}
