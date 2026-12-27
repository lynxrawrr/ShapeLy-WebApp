import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiCheck,
  FiChevronDown,
  FiCopy,
  FiExternalLink,
  FiRotateCcw,
} from "react-icons/fi";
import s from "./CalculatorPage.module.scss";
import ShapeIllustration from "../../components/ShapeIllustration/ShapeIllustration";
import {
  CALC_SHAPES,
  LENGTH_UNITS,
  PI_MODES,
  buildCopyText,
  calculateInverse,
  calculateNormal,
  getCalcShape,
  getExampleInputs,
  unitSuffix,
} from "./calculatorEngine";

const FLAT_SHAPES = CALC_SHAPES.filter((item) => item.categoryLabel === "Sisi Datar");
const CURVED_SHAPES = CALC_SHAPES.filter((item) => item.categoryLabel === "Sisi Lengkung");
const ORDERED_SHAPES = [...FLAT_SHAPES, ...CURVED_SHAPES];

async function copyTextSafe(text) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function CalculatorPage() {
  const [shapeKey, setShapeKey] = useState("cube");
  const [mode, setMode] = useState("normal"); // "normal" | "inverse"
  const [targetId, setTargetId] = useState(CALC_SHAPES[0].inverseTargets[0].id);
  const [unit, setUnit] = useState("cm");
  const [piMode, setPiMode] = useState("3.14");
  const [rawInputs, setRawInputs] = useState(() =>
    getExampleInputs("cube", "normal")
  );
  const [copied, setCopied] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);

  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const listboxRef = useRef(null);
  const copyTimerRef = useRef(0);

  const activeShape = getCalcShape(shapeKey);
  const activeTarget =
    activeShape.inverseTargets.find((item) => item.id === targetId) ??
    activeShape.inverseTargets[0];
  const activeTargetId = activeTarget.id;
  const activeFields =
    mode === "inverse" ? activeTarget.fields : activeShape.normalFields;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const result =
    mode === "inverse"
      ? calculateInverse(shapeKey, activeTargetId, rawInputs, {
          unit,
          piMode,
        })
      : calculateNormal(shapeKey, rawInputs, { unit, piMode });

  const handleSelectShape = (nextKey) => {
    const nextShape = getCalcShape(nextKey);
    const nextTargetId = nextShape.inverseTargets[0].id;
    setShapeKey(nextKey);
    setTargetId(nextTargetId);
    setRawInputs(getExampleInputs(nextKey, mode, nextTargetId));
    setCopied(false);
    setMenuOpen(false);
    triggerRef.current?.focus();
  };

  const openMenuAt = (idx) => {
    setHighlightedIdx(idx);
    setMenuOpen(true);
    window.requestAnimationFrame(() => {
      listboxRef.current?.focus();
    });
  };

  const handleToggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
      return;
    }
    const currIdx = Math.max(
      0,
      ORDERED_SHAPES.findIndex((item) => item.key === shapeKey)
    );
    openMenuAt(currIdx);
  };

  const handleTriggerKeyDown = (e) => {
    const currIdx = Math.max(
      0,
      ORDERED_SHAPES.findIndex((item) => item.key === shapeKey)
    );

    if (e.key === "ArrowDown") {
      e.preventDefault();
      openMenuAt((currIdx + 1) % ORDERED_SHAPES.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openMenuAt((currIdx - 1 + ORDERED_SHAPES.length) % ORDERED_SHAPES.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleToggleMenu();
    }
  };

  const handleListboxKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % ORDERED_SHAPES.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIdx(
        (prev) => (prev - 1 + ORDERED_SHAPES.length) % ORDERED_SHAPES.length
      );
    } else if (e.key === "Home") {
      e.preventDefault();
      setHighlightedIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHighlightedIdx(ORDERED_SHAPES.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const picked = ORDERED_SHAPES[highlightedIdx];
      if (picked) handleSelectShape(picked.key);
    } else if (e.key === "Tab") {
      setMenuOpen(false);
    }
  };

  const handleSelectMode = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setRawInputs(getExampleInputs(shapeKey, nextMode, activeTargetId));
    setCopied(false);
  };

  const handleTargetChange = (e) => {
    const nextId = e.target.value;
    setTargetId(nextId);
    setRawInputs(getExampleInputs(shapeKey, "inverse", nextId));
    setCopied(false);
  };

  const handleInputChange = (fieldKey, value) => {
    setRawInputs((prev) => ({ ...prev, [fieldKey]: value }));
    setCopied(false);
  };

  const handleFillExample = () => {
    setRawInputs(getExampleInputs(shapeKey, mode, activeTargetId));
    setCopied(false);
  };

  const handleReset = () => {
    setRawInputs({});
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = buildCopyText(result);
    if (!text) return;
    const ok = await copyTextSafe(text);
    if (!ok) return;

    setCopied(true);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = 0;
    }, 2000);
  };

  const hasFieldErrors = Object.keys(result.fieldErrors ?? {}).length > 0;
  const primaryMetrics =
    result.status === "ok" ? result.metrics.filter((m) => m.isPrimary) : [];
  const secondaryMetrics =
    result.status === "ok" ? result.metrics.filter((m) => !m.isPrimary) : [];

  const highlightedShape = ORDERED_SHAPES[highlightedIdx];

  return (
    <div className={s.page}>
      <div className="container">
        <header className={s.head}>
          <h1 className={s.title}>Kalkulator Bangun Ruang</h1>
          <p className={s.desc}>
            Hitung volume, luas permukaan, dan konversi Liter, atau cari dimensi
            secara terbalik.
          </p>
        </header>

        {/* Main 2-Column Workspace */}
        <div className={s.workspace}>
          {/* Left: Input Panel */}
          <section className={s.inputPanel} aria-label="Panel input kalkulator">
            {/* Tactile Shape Dropdown + Viewer Link */}
            <div className={s.shapeTopRow}>
              <div ref={dropdownRef} className={s.dropdownWrap}>
                <button
                  ref={triggerRef}
                  type="button"
                  className={`${s.shapeTrigger} ${menuOpen ? s.shapeTriggerOpen : ""}`}
                  aria-haspopup="listbox"
                  aria-expanded={menuOpen}
                  aria-controls="calc-shape-listbox"
                  onClick={handleToggleMenu}
                  onKeyDown={handleTriggerKeyDown}
                >
                  <span className={s.triggerThumb} aria-hidden="true">
                    <ShapeIllustration
                      shapeKey={activeShape.key}
                      className={s.triggerSvg}
                    />
                  </span>

                  <span className={s.triggerText}>
                    <span className={s.triggerTitle}>{activeShape.title}</span>
                    <span className={s.triggerMeta}>
                      {activeShape.categoryLabel}
                    </span>
                  </span>

                  <FiChevronDown
                    size={18}
                    className={`${s.triggerChevron} ${menuOpen ? s.triggerChevronOpen : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {menuOpen && (
                  <div
                    ref={listboxRef}
                    id="calc-shape-listbox"
                    role="listbox"
                    tabIndex={-1}
                    aria-label="Pilih bangun ruang"
                    aria-activedescendant={
                      highlightedShape
                        ? `calc-opt-${highlightedShape.key}`
                        : undefined
                    }
                    className={s.dropdownMenu}
                    onKeyDown={handleListboxKeyDown}
                  >
                    <div className={s.menuGroup}>
                      <div className={s.menuGroupLabel} aria-hidden="true">
                        Sisi Datar
                      </div>
                      {FLAT_SHAPES.map((item) => {
                        const globalIdx = ORDERED_SHAPES.findIndex(
                          (x) => x.key === item.key
                        );
                        const isSelected = item.key === activeShape.key;
                        const isHighlighted = globalIdx === highlightedIdx;
                        return (
                          <button
                            key={item.key}
                            id={`calc-opt-${item.key}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`${s.menuOption} ${isSelected ? s.menuOptionSelected : ""} ${isHighlighted ? s.menuOptionFocused : ""}`}
                            onMouseEnter={() => setHighlightedIdx(globalIdx)}
                            onClick={() => handleSelectShape(item.key)}
                          >
                            <span className={s.optionThumb} aria-hidden="true">
                              <ShapeIllustration
                                shapeKey={item.key}
                                className={s.optionSvg}
                              />
                            </span>
                            <span className={s.optionName}>{item.title}</span>
                            {isSelected && (
                              <FiCheck
                                size={15}
                                className={s.optionCheck}
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className={s.menuDivider} />

                    <div className={s.menuGroup}>
                      <div className={s.menuGroupLabel} aria-hidden="true">
                        Sisi Lengkung
                      </div>
                      {CURVED_SHAPES.map((item) => {
                        const globalIdx = ORDERED_SHAPES.findIndex(
                          (x) => x.key === item.key
                        );
                        const isSelected = item.key === activeShape.key;
                        const isHighlighted = globalIdx === highlightedIdx;
                        return (
                          <button
                            key={item.key}
                            id={`calc-opt-${item.key}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`${s.menuOption} ${isSelected ? s.menuOptionSelected : ""} ${isHighlighted ? s.menuOptionFocused : ""}`}
                            onMouseEnter={() => setHighlightedIdx(globalIdx)}
                            onClick={() => handleSelectShape(item.key)}
                          >
                            <span className={s.optionThumb} aria-hidden="true">
                              <ShapeIllustration
                                shapeKey={item.key}
                                className={s.optionSvg}
                              />
                            </span>
                            <span className={s.optionName}>{item.title}</span>
                            {isSelected && (
                              <FiCheck
                                size={15}
                                className={s.optionCheck}
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <Link
                to={`/shape/${activeShape.key}`}
                className={s.viewerLink}
              >
                <span>Buka di Viewer 3D</span>
                <FiExternalLink size={14} aria-hidden="true" />
              </Link>
            </div>

            {/* Mode Switcher */}
            <div
              className={s.modeSwitch}
              role="group"
              aria-label="Pilih mode perhitungan"
            >
              <button
                type="button"
                aria-pressed={mode === "normal"}
                onClick={() => handleSelectMode("normal")}
                className={`${s.modeBtn} ${mode === "normal" ? s.modeBtnActive : ""}`}
              >
                Hitung Normal
              </button>
              <button
                type="button"
                aria-pressed={mode === "inverse"}
                onClick={() => handleSelectMode("inverse")}
                className={`${s.modeBtn} ${mode === "inverse" ? s.modeBtnActive : ""}`}
              >
                Cari Dimensi
              </button>
            </div>

            {/* Target selector (inverse mode only) */}
            {mode === "inverse" && (
              <div className={s.controlBlock}>
                <label htmlFor="calc-target" className={s.controlLabel}>
                  Target yang Dicari
                </label>
                <select
                  id="calc-target"
                  className={s.targetSelect}
                  value={activeTarget.id}
                  onChange={handleTargetChange}
                >
                  {activeShape.inverseTargets.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Unit & Pi Controls */}
            <div className={s.optionsRow}>
              <div className={s.controlBlock}>
                <span className={s.controlLabel}>Satuan Panjang</span>
                <div
                  className={s.segFour}
                  role="group"
                  aria-label="Pilih satuan panjang"
                >
                  {LENGTH_UNITS.map((u) => {
                    const active = unit === u;
                    return (
                      <button
                        key={u}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setUnit(u)}
                        className={`${s.chipBtn} ${active ? s.chipBtnActive : ""}`}
                      >
                        {u}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeShape.usesPi && (
                <div className={s.controlBlock}>
                  <span className={s.controlLabel}>Nilai π</span>
                  <div
                    className={s.segThree}
                    role="group"
                    aria-label="Pilih nilai pi"
                  >
                    {PI_MODES.map((item) => {
                      const active = piMode === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPiMode(item.id)}
                          className={`${s.chipBtn} ${active ? s.chipBtnActive : ""}`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Numeric Inputs */}
            <div className={s.fieldList}>
              {activeFields.map((field) => {
                const inputId = `calc-input-${activeShape.key}-${field.key}`;
                const suffix = unitSuffix(unit, field.unitKind);
                const err = result.fieldErrors?.[field.key] ?? null;

                return (
                  <div key={field.key} className={s.fieldBlock}>
                    <label htmlFor={inputId} className={s.controlLabel}>
                      {field.label}
                    </label>
                    <div
                      className={`${s.inputWrap} ${err ? s.inputWrapError : ""}`}
                    >
                      <input
                        id={inputId}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        value={rawInputs[field.key] ?? ""}
                        onChange={(e) =>
                          handleInputChange(field.key, e.target.value)
                        }
                        placeholder={`Contoh: ${field.example}`}
                        aria-invalid={Boolean(err)}
                        aria-describedby={err ? `${inputId}-error` : undefined}
                        className={s.numInput}
                      />
                      <span className={s.inputSuffix} aria-hidden="true">
                        {suffix}
                      </span>
                    </div>
                    {err && (
                      <p
                        id={`${inputId}-error`}
                        role="alert"
                        className={s.fieldError}
                      >
                        {err}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {result.formError && (
              <div role="alert" className={s.formError}>
                {result.formError}
              </div>
            )}

            <div className={s.inputActions}>
              <button
                type="button"
                className={s.btnExample}
                onClick={handleFillExample}
              >
                Isi Contoh
              </button>
              <button
                type="button"
                className={s.btnReset}
                onClick={handleReset}
              >
                <FiRotateCcw size={14} aria-hidden="true" />
                <span>Reset</span>
              </button>
              <span className={s.liveHint}>
                Ubah angka untuk menghitung langsung
              </span>
            </div>
          </section>

          {/* Right: Unified Results, Conversion & Steps Panel */}
          <section
            className={s.outputPanel}
            aria-label="Hasil perhitungan dan langkah pengerjaan"
          >
            {result.status === "empty" && (
              <div className={s.stateCard}>
                <h2 className={s.stateTitle}>Siap Menghitung</h2>
                <p className={s.stateDesc}>
                  Isi semua kolom dimensi di panel sebelah kiri (boleh memakai
                  desimal titik atau koma), atau klik tombol contoh untuk
                  melihat hasil langsung.
                </p>
                <button
                  type="button"
                  className="btn btnPrimary"
                  onClick={handleFillExample}
                >
                  Isi Contoh {activeShape.title}
                </button>
              </div>
            )}

            {result.status === "error" && (
              <div className={`${s.stateCard} ${s.stateCardError}`}>
                <h2 className={s.stateTitle}>Periksa Kembali Input</h2>
                <p className={s.stateDesc}>
                  {result.formError
                    ? result.formError
                    : hasFieldErrors
                      ? "Ada nilai yang belum valid. Pastikan setiap kolom berisi angka positif lebih besar dari 0."
                      : "Periksa angka yang dimasukkan."}
                </p>
              </div>
            )}

            {result.status === "ok" && (
              <div className={s.resultCard}>
                <div className={s.resultHead}>
                  <div>
                    <h2 className={s.resultTitle}>Hasil Perhitungan</h2>
                    <p className={s.resultMeta}>
                      {activeShape.title} · Satuan {unit}
                      {activeShape.usesPi ? ` · π = ${result.pi.label}` : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    className={`${s.copyBtn} ${copied ? s.copyBtnDone : ""}`}
                    onClick={handleCopy}
                  >
                    {copied ? (
                      <FiCheck size={15} aria-hidden="true" />
                    ) : (
                      <FiCopy size={15} aria-hidden="true" />
                    )}
                    <span>{copied ? "Tersalin" : "Salin Hasil"}</span>
                  </button>
                </div>

                <span className={s.srOnly} aria-live="polite">
                  {copied
                    ? "Hasil perhitungan berhasil disalin ke clipboard."
                    : ""}
                </span>

                {/* Inverse solved dimension highlight */}
                {result.mode === "inverse" &&
                  result.solvedMetrics?.length > 0 && (
                    <div className={s.solvedGrid}>
                      {result.solvedMetrics.map((m) => (
                        <div key={m.key} className={s.solvedCard}>
                          <span className={s.metricLabel}>
                            {m.label} ({m.symbol}) ditemukan
                          </span>
                          <span className={s.solvedValue}>{m.formatted}</span>
                        </div>
                      ))}
                    </div>
                  )}

                {/* Primary Volume & Surface Area */}
                <div className={s.primaryMetrics}>
                  {primaryMetrics.map((m) => (
                    <div key={m.key} className={s.metricCard}>
                      <span className={s.metricLabel}>
                        {m.label} ({m.symbol})
                      </span>
                      <span className={s.metricValue}>{m.formatted}</span>
                    </div>
                  ))}
                </div>

                {/* Secondary Metrics */}
                {secondaryMetrics.length > 0 && (
                  <dl className={s.secondaryMetrics}>
                    {secondaryMetrics.map((m) => (
                      <div key={m.key} className={s.secondaryItem}>
                        <dt>
                          {m.label} ({m.symbol})
                        </dt>
                        <dd>{m.formatted}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {/* Volume Conversion Strip */}
                <div className={s.conversionBox}>
                  <span className={s.sectionLabel}>
                    Konversi Volume Otomatis
                  </span>
                  <div className={s.conversionList}>
                    {result.volumeConversions.items.map((item) => (
                      <div key={item.key} className={s.conversionChip}>
                        <span className={s.conversionLabel}>{item.label}</span>
                        <span className={s.conversionVal}>
                          {item.formatted}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Integrated Step-by-Step Solution */}
                <div className={s.stepsSection}>
                  <h3 className={s.sectionLabel}>Langkah Pengerjaan</h3>
                  <ol className={s.stepsList}>
                    {result.steps.map((step, idx) => (
                      <li key={idx} className={s.stepItem}>
                        <div className={s.stepHeading}>{step.title}</div>
                        <dl className={s.stepRows}>
                          <div className={s.stepRow}>
                            <dt>Rumus</dt>
                            <dd>{step.formula}</dd>
                          </div>
                          <div className={s.stepRow}>
                            <dt>Substitusi</dt>
                            <dd>{step.substitution}</dd>
                          </div>
                          <div className={s.stepRowResult}>
                            <dt>Hasil</dt>
                            <dd>{step.result}</dd>
                          </div>
                        </dl>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
