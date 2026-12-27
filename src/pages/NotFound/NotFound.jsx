import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import styles from "./NotFound.module.scss";

function MissingSolidSvg() {
  return (
    <svg
      viewBox="0 0 320 260"
      fill="none"
      aria-hidden="true"
      className={styles.svg}
      width={320}
      height={260}
    >
      {/* Subtle isometric floor plane */}
      <polygon
        points="160,152 252,198 160,244 68,198"
        fill="var(--bg-secondary)"
        fillOpacity="0.65"
        stroke="var(--border-medium)"
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* Base face (Alas - Blue) */}
      <polygon
        points="160,150 222,181 160,212 98,181"
        fill="var(--geo-base)"
        fillOpacity="0.3"
        stroke="var(--geo-edge)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Left vertical face (Sisi Tegak - Amber) */}
      <polygon
        points="98,109 160,140 160,212 98,181"
        fill="var(--geo-lateral)"
        fillOpacity="0.28"
        stroke="var(--geo-edge)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Back-right inner edges */}
      <line
        x1="160"
        y1="78"
        x2="160"
        y2="150"
        stroke="var(--geo-edge)"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        strokeOpacity="0.45"
      />
      <line
        x1="222"
        y1="109"
        x2="222"
        y2="181"
        stroke="var(--geo-edge)"
        strokeWidth="1.2"
        strokeDasharray="4 4"
        strokeOpacity="0.45"
      />

      {/* Missing front-right face outlined in accent dashed stroke */}
      <polygon
        points="160,140 222,109 222,181 160,212"
        fill="var(--accent-soft)"
        fillOpacity="0.55"
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeDasharray="5 4"
        strokeLinejoin="round"
      />

      {/* Lifted top face (Tutup - Teal), offset upward to signify missing/open solid */}
      <g transform="translate(0 -26)">
        <polygon
          points="160,78 222,109 160,140 98,109"
          fill="var(--geo-top)"
          fillOpacity="0.34"
          stroke="var(--geo-edge)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </g>

      {/* Subtle vertical guide connectors from lifted top to cube corners */}
      <line
        x1="98"
        y1="83"
        x2="98"
        y2="109"
        stroke="var(--accent)"
        strokeWidth="1.1"
        strokeDasharray="2 3"
        strokeOpacity="0.7"
      />
      <line
        x1="160"
        y1="114"
        x2="160"
        y2="140"
        stroke="var(--accent)"
        strokeWidth="1.1"
        strokeDasharray="2 3"
        strokeOpacity="0.7"
      />
      <line
        x1="222"
        y1="83"
        x2="222"
        y2="109"
        stroke="var(--accent)"
        strokeWidth="1.1"
        strokeDasharray="2 3"
        strokeOpacity="0.7"
      />

      {/* Crisp vertex markers */}
      <circle cx="160" cy="140" r="3.2" fill="var(--accent)" />
      <circle cx="222" cy="109" r="3.2" fill="var(--accent)" />
      <circle cx="160" cy="212" r="3.2" fill="var(--geo-edge)" />
    </svg>
  );
}

export default function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <section className={styles.page}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.copyCol}>
            <div className={styles.metaRow}>
              <span className={styles.code}>404</span>
              <span className={styles.sep} aria-hidden="true">
                /
              </span>
              <span className={styles.path} title={location.pathname}>
                {location.pathname}
              </span>
            </div>

            <h1 className={styles.title}>Halaman tidak ditemukan.</h1>

            <p className={styles.desc}>
              Alamat yang kamu buka tidak tersedia atau sudah berpindah. Kamu
              bisa kembali ke beranda atau langsung membuka ruang kerja yang
              tersedia di ShapeLy.
            </p>

            <div className={styles.actions}>
              <Link to="/" className="btn btnPrimary">
                Kembali ke Beranda
              </Link>

              <Link to="/shapes" className="btn btnOutline">
                Buka Katalog
              </Link>
            </div>

            <div className={styles.quickLinks}>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className={styles.backBtn}
              >
                <FiArrowLeft size={15} aria-hidden="true" />
                <span>Halaman sebelumnya</span>
              </button>

              <span className={styles.linkDot} aria-hidden="true">
                ·
              </span>
              <Link to="/calculator" className={styles.textLink}>
                Kalkulator
              </Link>

              <span className={styles.linkDot} aria-hidden="true">
                ·
              </span>
              <Link to="/quiz" className={styles.textLink}>
                Latihan
              </Link>
            </div>
          </div>

          <div className={styles.visualCol}>
            <div className={styles.plate}>
              <MissingSolidSvg />
              <div className={styles.plateFoot}>
                <span className={styles.plateCode}>KOORDINAT TIDAK DITEMUKAN</span>
                <span className={styles.plateStatus}>ERR 404</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
