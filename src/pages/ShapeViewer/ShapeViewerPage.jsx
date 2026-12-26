import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiChevronLeft,
  FiChevronRight,
  FiInfo,
  FiRefreshCw,
  FiPlus,
  FiMinus,
  FiCornerUpLeft,
  FiMaximize2,
  FiMinimize2,
} from "react-icons/fi";
import s from "./ShapeViewerPage.module.scss";
import { getShapeNav } from "../../app/shapes.config";
import { useIsDesktop } from "../../hooks/useIsDesktop";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { useTheme } from "../../hooks/useTheme";

const MATERIAL_MODES = [
  { id: "acrylic", label: "Akrilik" },
  { id: "solid", label: "Solid" },
  { id: "wireframe", label: "Wireframe" },
];

function buildDefaultDims(dimensions) {
  return Object.fromEntries(dimensions.map((d) => [d.key, d.default]));
}

export default function ShapeViewerPage({
  shapeKey,
  title,
  initFn,
  dimensions = [],
  hasTop = true,
  lateralLabel = "Sisi Tegak",
  formulaTitle = "Rumus",
  formulas = [],
  defaultExample = { lines: [] },
}) {
  const isDesktop = useIsDesktop(1100);
  useBodyScrollLock(isDesktop);

  const { theme } = useTheme();
  const mountRef = useRef(null);
  const canvasWindowRef = useRef(null);
  const apiRef = useRef(null);

  const defaultDims = useMemo(() => buildDefaultDims(dimensions), [dimensions]);
  const [dims, setDims] = useState(() => buildDefaultDims(dimensions));
  const [example, setExample] = useState(defaultExample);
  const [netPercent, setNetPercent] = useState(0);
  const [materialMode, setMaterialMode] = useState("acrylic");
  const [infoActive, setInfoActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const initialThemeRef = useRef(theme);
  const initialModeRef = useRef(materialMode);
  const initialDimsRef = useRef(dims);

  useEffect(() => {
    if (!mountRef.current) return;

    const api = initFn({
      mountEl: mountRef.current,
      initialTheme: initialThemeRef.current,
      initialMaterialMode: initialModeRef.current,
      initialDimensions: initialDimsRef.current,
      onExampleChange: setExample,
      onProgressChange: (p) => setNetPercent(Math.round(p * 100)),
      onInfoChange: setInfoActive,
    });

    apiRef.current = api;

    return () => {
      api?.destroy?.();
      if (apiRef.current === api) {
        apiRef.current = null;
      }
    };
  }, [initFn]);

  useEffect(() => {
    initialThemeRef.current = theme;
    apiRef.current?.setTheme?.(theme);
  }, [theme]);

  useEffect(() => {
    initialModeRef.current = materialMode;
    apiRef.current?.setMaterialMode?.(materialMode);
  }, [materialMode]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(document.fullscreenElement === canvasWindowRef.current);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const { prev, next } = getShapeNav(shapeKey);
  const isUnfolded = netPercent > 0;
  const isDefaultDims = dimensions.every((d) => dims[d.key] === d.default);

  function handleSliderChange(e) {
    const pct = Number(e.target.value);
    setNetPercent(pct);
    apiRef.current?.setProgress?.(pct / 100);
  }

  function handleDimChange(key, value) {
    const num = Number(value);
    const nextDims = { ...dims, [key]: num };
    setDims(nextDims);
    initialDimsRef.current = nextDims;
    apiRef.current?.setDimensions?.(nextDims);
  }

  function handleResetDims() {
    setDims(defaultDims);
    initialDimsRef.current = defaultDims;
    apiRef.current?.setDimensions?.(defaultDims);
  }

  function handleToggleInfo() {
    if (isUnfolded) return;
    apiRef.current?.toggleInfo?.();
  }

  function handleFirstInteraction() {
    if (!hasInteracted) {
      setHasInteracted(true);
    }
  }

  async function handleToggleFullscreen() {
    const target = canvasWindowRef.current;
    if (!target) return;

    try {
      if (document.fullscreenElement === target) {
        await document.exitFullscreen();
      } else if (target.requestFullscreen) {
        await target.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen rejections in restricted contexts
    }
  }

  return (
    <div className={s.page}>
      <div className={s.layout}>
        {/* Left Controls */}
        <aside className={s.sidebarLeft} aria-label="Panel kendali 3D">
          <div className={s.sidebarContent}>
            {/* Jaring-Jaring Continuous Slider */}
            <section className={s.controlSection}>
              <div className={s.sectionHead}>
                <label htmlFor="net-progress-slider" className={s.panelTitle}>
                  Jaring-Jaring
                </label>
                <span className={s.percentBadge}>{netPercent}%</span>
              </div>

              <input
                id="net-progress-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={netPercent}
                onChange={handleSliderChange}
                className={s.rangeInput}
                aria-valuetext={`${netPercent} persen terbuka`}
              />

              <div className={s.quickFoldRow}>
                <button
                  type="button"
                  className={s.btnOutline}
                  onClick={() => apiRef.current?.fold?.()}
                >
                  Lipat
                </button>
                <button
                  type="button"
                  className={s.btnPrimary}
                  onClick={() => apiRef.current?.unfold?.()}
                >
                  Buka
                </button>
              </div>
            </section>

            <div className={s.divider} />

            {/* Individual Dimensions (CM) */}
            {dimensions.length > 0 && (
              <>
                <section
                  className={s.controlSection}
                  aria-label="Dimensi bangun ruang dalam sentimeter"
                >
                  <div className={s.sectionHead}>
                    <h2 className={s.panelTitle}>Dimensi (cm)</h2>
                    <button
                      type="button"
                      className={s.resetDimsBtn}
                      onClick={handleResetDims}
                      disabled={isDefaultDims}
                      aria-label="Reset dimensi ke nilai awal"
                    >
                      Reset
                    </button>
                  </div>

                  <div className={s.dimList}>
                    {dimensions.map((d) => {
                      const val = dims[d.key] ?? d.default;
                      return (
                        <div key={d.key} className={s.dimItem}>
                          <div className={s.dimHead}>
                            <label
                              htmlFor={`dim-${d.key}`}
                              className={s.dimLabel}
                            >
                              {d.label}
                            </label>
                            <span className={s.dimValue}>
                              {val}
                              {"\u00A0"}
                              {d.unit}
                            </span>
                          </div>
                          <input
                            id={`dim-${d.key}`}
                            type="range"
                            min={d.min}
                            max={d.max}
                            step={d.step}
                            value={val}
                            onChange={(e) =>
                              handleDimChange(d.key, e.target.value)
                            }
                            className={s.rangeInput}
                            aria-valuetext={`${val} sentimeter`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </section>

                <div className={s.divider} />
              </>
            )}

            {/* 3D Material Mode Switcher */}
            <section className={s.controlSection}>
              <h2 className={s.panelTitle}>Mode Tampilan</h2>

              <div
                className={s.segmented}
                role="group"
                aria-label="Pilih mode material 3D"
              >
                {MATERIAL_MODES.map((item) => {
                  const active = materialMode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMaterialMode(item.id)}
                      aria-pressed={active}
                      className={`${s.segBtn} ${active ? s.segBtnActive : ""}`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className={s.legend} aria-label="Legenda warna sisi bangun">
                <span className={s.legendItem}>
                  <span
                    className={`${s.swatch} ${s.swatchBase}`}
                    aria-hidden="true"
                  />
                  Alas
                </span>
                {hasTop && (
                  <span className={s.legendItem}>
                    <span
                      className={`${s.swatch} ${s.swatchTop}`}
                      aria-hidden="true"
                    />
                    Tutup
                  </span>
                )}
                <span className={s.legendItem}>
                  <span
                    className={`${s.swatch} ${s.swatchLateral}`}
                    aria-hidden="true"
                  />
                  {lateralLabel}
                </span>
              </div>
            </section>

            <div className={s.divider} />

            {/* View & Info Controls */}
            <section className={s.controlSection}>
              <h2 className={s.panelTitle}>Anotasi & Kamera</h2>

              <div className={s.controlGroup}>
                <button
                  type="button"
                  className={`${s.btnToggle} ${infoActive ? s.btnToggleActive : ""}`}
                  onClick={handleToggleInfo}
                  disabled={isUnfolded}
                  aria-pressed={infoActive}
                >
                  <FiInfo size={16} aria-hidden="true" />
                  <span>
                    {infoActive ? "Sembunyikan Info" : "Tampilkan Info"}
                  </span>
                </button>

                {isUnfolded && (
                  <p className={s.disabledHint}>
                    Lipat kembali bangun untuk melihat info unsur.
                  </p>
                )}

                <div className={s.cameraRow}>
                  <button
                    type="button"
                    className={s.btnSecondary}
                    onClick={() => apiRef.current?.resetView?.()}
                  >
                    <FiRefreshCw size={15} aria-hidden="true" />
                    <span>Reset Kamera</span>
                  </button>

                  <div className={s.zoomActions} role="group" aria-label="Kontrol zoom kamera">
                    <button
                      type="button"
                      className={s.btnIcon}
                      onClick={() => apiRef.current?.zoomIn?.()}
                      aria-label="Perbesar kamera"
                    >
                      <FiPlus size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={s.btnIcon}
                      onClick={() => apiRef.current?.zoomOut?.()}
                      aria-label="Perkecil kamera"
                    >
                      <FiMinus size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className={s.sidebarFooter}>
            <Link to="/shapes" className={s.btnOutline}>
              <FiCornerUpLeft size={16} aria-hidden="true" /> Kembali ke
              Katalog
            </Link>
          </div>
        </aside>

        {/* Center 3D Stage */}
        <section className={s.stageArea} aria-label={`Viewer 3D ${title}`}>
          <header className={s.stageHeader}>
            <Link
              to={prev ?? "/shapes"}
              className={s.navArrow}
              aria-label="Bangun ruang sebelumnya"
            >
              <FiChevronLeft size={22} aria-hidden="true" />
            </Link>

            <h1 className={s.shapeTitle}>{title}</h1>

            <Link
              to={next ?? "/shapes"}
              className={s.navArrow}
              aria-label="Bangun ruang berikutnya"
            >
              <FiChevronRight size={22} aria-hidden="true" />
            </Link>
          </header>

          <div className={s.canvasContainer}>
            <div ref={canvasWindowRef} className={s.canvasWindow}>
              <div
                ref={mountRef}
                className={s.canvasMount}
                onPointerDown={handleFirstInteraction}
                onTouchStart={handleFirstInteraction}
              />

              <button
                type="button"
                className={s.fullscreenBtn}
                onClick={handleToggleFullscreen}
                aria-label={
                  isFullscreen ? "Keluar dari layar penuh" : "Masuk layar penuh"
                }
                aria-pressed={isFullscreen}
                title={isFullscreen ? "Keluar layar penuh" : "Layar penuh"}
              >
                {isFullscreen ? (
                  <FiMinimize2 size={17} aria-hidden="true" />
                ) : (
                  <FiMaximize2 size={17} aria-hidden="true" />
                )}
              </button>

              <div
                className={`${s.canvasHint} ${hasInteracted ? s.canvasHintHidden : ""}`}
                aria-hidden={hasInteracted}
              >
                Klik dan seret untuk memutar objek
              </div>
            </div>
          </div>
        </section>

        {/* Right Info & Formulas */}
        <aside className={s.sidebarRight} aria-label="Rumus dan contoh hitungan">
          <div className={s.infoBlock}>
            <h2 className={s.panelTitle}>{formulaTitle}</h2>
            <div className={s.formulaList}>
              {formulas.map((f, idx) => (
                <div key={idx} className={s.formulaItem}>
                  <span className={s.formulaLabel}>{f.label}</span>
                  <span className={s.formulaValue}>{f.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={s.divider} />

          {/* Editorial Math Note Card (Opsi 2: full subtle border + header label) */}
          <div className={s.infoBlock}>
            <div className={s.calcBox}>
              <div className={s.calcHeader}>
                <h2 className={s.calcTitle}>Contoh Hitungan</h2>
              </div>
              <div className={s.calcBody}>
                {example?.lines?.length > 0 ? (
                  example.lines.map((line, idx) => (
                    <div key={idx} className={s.calcLine}>
                      {line}
                    </div>
                  ))
                ) : (
                  <span className={s.emptyState}>
                    Ubah dimensi bangun untuk melihat simulasi hitungan.
                  </span>
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
