import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import s from "./Shapes.module.scss";
import { SHAPES } from "../../app/shapes.config";
import ShapeIllustration from "../../components/ShapeIllustration/ShapeIllustration";

const FLAT_COUNT = SHAPES.filter((item) => item.category === "sisi-datar").length;
const CURVED_COUNT = SHAPES.filter(
  (item) => item.category === "sisi-lengkung"
).length;

const FILTERS = [
  { id: "all", label: "Semua", count: SHAPES.length },
  { id: "sisi-datar", label: "Sisi Datar", count: FLAT_COUNT },
  { id: "sisi-lengkung", label: "Sisi Lengkung", count: CURVED_COUNT },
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
                  <span>{filter.label}</span>
                  <span className={s.filterCount}>{filter.count}</span>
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
                  <FiArrowRight
                    size={15}
                    className={s.arrowIcon}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
