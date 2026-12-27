import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import styles from "./Home.module.scss";

const HeroStage3D = lazy(
  () => import("../../components/HeroStage3D/HeroStage3D")
);

function StageFallback() {
  return (
    <div className={styles.stageFallback} aria-live="polite">
      <span>Memuat model 3D...</span>
    </div>
  );
}

export default function Home() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-label="Beranda ShapeLy">
        <div className={styles.heroContextWrap}>
          <div className={styles.heroContext}>
            <h1 className={styles.title}>
              Putar, bongkar, dan pahami bangun ruang.
            </h1>

            <p className={styles.subtitle}>
              Eksplorasi bangun ruang 3D secara langsung. Bentangkan
              jaring-jaring, ubah dimensi, dan uji pemahamanmu.
            </p>

            <div className={styles.heroActions}>
              <Link
                to="/shapes"
                className="btn btnPrimary"
                onClick={() => window.scrollTo(0, 0)}
              >
                Mulai Eksplorasi
              </Link>

              <Link
                to="/quiz"
                className="btn btnOutline"
                onClick={() => window.scrollTo(0, 0)}
              >
                Coba Latihan
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.heroStage}>
          <Suspense fallback={<StageFallback />}>
            <HeroStage3D />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
