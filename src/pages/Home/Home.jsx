import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./Home.module.scss";

import { SHAPES, getShapeConfig } from "../../app/shapes.config";

const HeroStage3D = lazy(
  () => import("../../components/HeroStage3D/HeroStage3D")
);

function StageFallback() {
  return (
    <div className={styles.stageFallback} aria-live="polite">
      <span>Memuat panggung 3D...</span>
    </div>
  );
}

export default function Home() {
  const [activeShapeKey, setActiveShapeKey] = useState("cube");
  const activeShape = getShapeConfig(activeShapeKey) ?? SHAPES[0];

  return (
    <div className={styles.page}>
      <section className={`container ${styles.hero}`}>
        <div className={styles.heroStage}>
          <Suspense fallback={<StageFallback />}>
            <HeroStage3D
              activeShapeKey={activeShapeKey}
              onSelectShape={setActiveShapeKey}
            />
          </Suspense>
        </div>

        <div className={styles.heroContext}>
          <h1 className={styles.title}>
            Putar, bongkar, dan pahami bangun ruang.
          </h1>

          <p className={styles.subtitle}>
            Putar model 3D langsung di samping untuk mengamati bentuknya. Masuk
            ke ruang belajar untuk membentangkan jaring-jaring, ganti mode
            material, dan uji rumusnya.
          </p>

          <div className={styles.heroActions}>
            <Link
              to={`/shape/${activeShape.key}`}
              className="btn btnPrimary"
              onClick={() => window.scrollTo(0, 0)}
            >
              Buka Ruang Belajar {activeShape.title}
            </Link>

            <Link
              to="/shapes"
              className="btn btnOutline"
              onClick={() => window.scrollTo(0, 0)}
            >
              Lihat Semua Bangun
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
