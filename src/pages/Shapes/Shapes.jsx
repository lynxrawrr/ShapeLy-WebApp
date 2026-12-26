import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import s from "./Shapes.module.scss";
import { SHAPES } from "../../app/shapes.config";
import ShapeIllustration from "../../components/ShapeIllustration/ShapeIllustration";

const FILTERS = [
  { id: "all", label: "Semua Bangun" },
  { id: "sisi-datar", label: "Sisi Datar" },
  { id: "sisi-lengkung", label: "Sisi Lengkung" },
];

export default function Shapes() {
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredShapes =
    activeFilter === "all"
      ? SHAPES
      : SHAPES.filter((item) => item.category === activeFilter);

  return (
    <div className={s.page}>
      <div className="container">
        <header className={s.head}>
          <div className={s.headCopy}>
            <h1 className={s.title}>Katalog Bangun Ruang</h1>
            <p className={s.desc}>
              Pilih bangun ruang untuk membuka viewer 3D, membentangkan
              jaring-jaring, dan memeriksa rumus volume serta luas permukaan.
            </p>
          </div>

          <div
            className={s.filterGroup}
            role="group"
            aria-label="Filter kategori bangun ruang"
          >
            {FILTERS.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  aria-pressed={isSelected}
                  className={`${s.filterBtn} ${isSelected ? s.filterBtnActive : ""}`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </header>

        <div className={s.grid}>
          {filteredShapes.map((shape) => {
            const vol = shape.formulas?.find((f) => f.label === "Volume");
            const lp = shape.formulas?.find((f) => f.label === "Luas Permukaan");

            return (
              <Link
                key={shape.key}
                to={`/shape/${shape.key}`}
                className={s.card}
                onClick={() => window.scrollTo(0, 0)}
              >
                <div className={s.illustrationBox}>
                  <ShapeIllustration
                    shapeKey={shape.key}
                    className={s.illustration}
                  />
                </div>

                <div className={s.cardHead}>
                  <h2 className={s.cardTitle}>{shape.title}</h2>
                  <span className={s.categoryTag}>{shape.categoryLabel}</span>
                </div>

                <p className={s.cardDef}>
                  {shape.desc ?? "Definisi belum tersedia."}
                </p>

                <dl className={s.formulaList}>
                  {vol && (
                    <div className={s.formulaRow}>
                      <dt>Volume</dt>
                      <dd>{vol.value}</dd>
                    </div>
                  )}
                  {lp && (
                    <div className={s.formulaRow}>
                      <dt>Luas Permukaan</dt>
                      <dd>{lp.value}</dd>
                    </div>
                  )}
                </dl>

                <div className={s.cardFooter}>
                  <span className={s.btnText}>Buka Viewer 3D</span>
                  <FiArrowRight size={15} className={s.arrowIcon} aria-hidden="true" />
                </div>
              </Link>
            );
          })}

          {activeFilter === "all" && (
            <div className={`${s.card} ${s.summaryCard}`}>
              <div className={s.summaryBody}>
                <h2 className={s.summaryTitle}>Ringkasan Kategori</h2>
                <p className={s.summaryDesc}>
                  Kedelapan bangun di atas terbagi menjadi dua kelompok utama
                  berdasarkan bentuk sisi penyusunnya.
                </p>

                <dl className={s.summaryList}>
                  <div>
                    <dt>5 Bangun Sisi Datar</dt>
                    <dd>
                      Kubus, Balok, Prisma Segitiga, Limas Persegi, dan Limas
                      Segitiga
                    </dd>
                  </div>
                  <div>
                    <dt>3 Bangun Sisi Lengkung</dt>
                    <dd>Tabung, Kerucut, dan Bola</dd>
                  </div>
                </dl>

                <div className={s.legendNote}>
                  <span className={s.legendItem}>
                    <span className={`${s.swatch} ${s.swatchBase}`} aria-hidden="true" />
                    Alas
                  </span>
                  <span className={s.legendItem}>
                    <span className={`${s.swatch} ${s.swatchTop}`} aria-hidden="true" />
                    Tutup
                  </span>
                  <span className={s.legendItem}>
                    <span className={`${s.swatch} ${s.swatchLateral}`} aria-hidden="true" />
                    Selimut / Sisi Tegak
                  </span>
                </div>
              </div>

              <Link
                to="/shape/cube"
                className="btn btnPrimary"
                onClick={() => window.scrollTo(0, 0)}
              >
                Mulai dari Kubus
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
