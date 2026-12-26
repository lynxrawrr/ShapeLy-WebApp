import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import styles from "./NotFound.module.scss";

import notFoundImg from "../../assets/notfound/notfound.png";

export default function NotFound() {
  return (
    <section className={styles.container}>
      <div className="container">
        <div className={styles.contentWrap}>
          <div className={styles.textSide}>
            <span className={styles.code}>404</span>
            <h1 className={styles.title}>
              Halaman yang kamu cari tidak ditemukan.
            </h1>
            <p className={styles.desc}>
              Alamat halaman mungkin sudah berpindah atau tidak tersedia. Kamu
              bisa kembali ke beranda atau langsung membuka katalog bangun
              ruang.
            </p>

            <div className={styles.actions}>
              <Link to="/" className="btn btnPrimary">
                Kembali ke Beranda
              </Link>

              <Link to="/shapes" className="btn btnOutline">
                Buka Katalog Bangun
              </Link>
            </div>

            <button
              type="button"
              onClick={() => window.history.back()}
              className={styles.simpleBack}
            >
              <FiArrowLeft aria-hidden="true" /> Kembali ke halaman sebelumnya
            </button>
          </div>

          <div className={styles.visualSide}>
            <div className={styles.visualFrame}>
              <img
                src={notFoundImg}
                alt="Ilustrasi halaman tidak ditemukan"
                className={styles.image404}
                width={500}
                height={500}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
