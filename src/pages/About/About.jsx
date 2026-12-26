import { Link } from "react-router-dom";
import styles from "./About.module.scss";
import { SHAPES } from "../../app/shapes.config";
import ShapeIllustration from "../../components/ShapeIllustration/ShapeIllustration";

export default function About() {
  return (
    <div className={styles.page}>
      <article className={styles.article}>
        <header className={styles.header}>
          <h1 className={styles.title}>Tentang ShapeLy</h1>
          <p className={styles.lead}>
            Bangun ruang paling sulit dibayangkan ketika hanya digambar datar di
            papan tulis atau buku cetak. Garis depan dan belakang saling
            bertumpuk, sementara rumus volume dan luas permukaan sering berakhir
            sebagai hafalan tanpa pernah benar-benar melihat bidang penyusunnya.
          </p>
        </header>

        <section
          className={styles.section}
          aria-labelledby="cara-kerja-heading"
        >
          <h2 id="cara-kerja-heading" className={styles.sectionHeading}>
            Cara Kerja ShapeLy
          </h2>
          <p className={styles.bodyText}>
            ShapeLy dibuat sebagai ruang eksplorasi sederhana langsung di
            browser. Setiap bangun bisa diputar bebas, dibentangkan lipatan
            jaring-jaringnya sedikit demi sedikit, dan dilihat dalam tiga mode
            tampilan. Warna alas, tutup, dan selimut dibedakan secara konsisten
            agar hubungan antara bentuk 3D dan rumus matematikanya langsung
            masuk akal.
          </p>

          <div
            className={styles.visualStrip}
            aria-label="Ilustrasi 5 bangun ruang dan legenda warna semantik"
          >
            <div className={styles.shapesRow}>
              {SHAPES.map((shape) => (
                <div key={shape.key} className={styles.shapeItem}>
                  <ShapeIllustration
                    shapeKey={shape.key}
                    className={styles.shapeSvg}
                  />
                </div>
              ))}
            </div>

            <div className={styles.legendRow}>
              <span className={styles.legendItem}>
                <span
                  className={`${styles.swatch} ${styles.swatchBase}`}
                  aria-hidden="true"
                />
                Alas
              </span>
              <span className={styles.legendItem}>
                <span
                  className={`${styles.swatch} ${styles.swatchTop}`}
                  aria-hidden="true"
                />
                Tutup
              </span>
              <span className={styles.legendItem}>
                <span
                  className={`${styles.swatch} ${styles.swatchLateral}`}
                  aria-hidden="true"
                />
                Selimut / Sisi Tegak
              </span>
            </div>
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.sectionSpaced}`}
          aria-labelledby="siswa-pengajar-heading"
        >
          <h2 id="siswa-pengajar-heading" className={styles.sectionHeading}>
            Untuk Siswa dan Pengajar
          </h2>

          <div className={styles.cardStack}>
            <div className={styles.infoCard}>
              <h3 className={styles.cardTitle}>Belajar mandiri</h3>
              <p className={styles.bodyText}>
                Cocok untuk mengecek bentuk jaring-jaring dan menguji perubahan
                hasil volume maupun luas permukaan saat ukuran bangun diubah.
              </p>
            </div>

            <div className={styles.infoCard}>
              <h3 className={styles.cardTitle}>Presentasi di kelas</h3>
              <p className={styles.bodyText}>
                Gunakan mode layar penuh di viewer dan ganti tampilan ke Solid
                atau Wireframe saat ditampilkan melalui proyektor agar struktur
                sisi dan rusuk tetap terbaca dari bangku belakang.
              </p>
            </div>
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.sectionSpaced}`}
          aria-labelledby="balik-proyek-heading"
        >
          <div className={styles.closingCard}>
            <h2 id="balik-proyek-heading" className={styles.closingHeading}>
              Di Balik Proyek
            </h2>
            <p className={styles.bodyText}>
              Proyek ini berawal dari eksperimen prototipe awal{" "}
              <a
                href="https://lynxrawrr.github.io/Geo3D/cone.html"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.inlineLink}
              >
                Geo3D
              </a>
              , lalu dikembangkan ulang menjadi aplikasi web ringan tanpa perlu
              instalasi agar bisa langsung dibuka di kelas maupun di rumah.
            </p>

            <div className={styles.closingFooter}>
              <span className={styles.techStack}>React · Vite · Three.js</span>

              <Link
                to="/shapes"
                className="btn btnOutline"
                onClick={() => window.scrollTo(0, 0)}
              >
                Buka Katalog Bangun Ruang
              </Link>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
