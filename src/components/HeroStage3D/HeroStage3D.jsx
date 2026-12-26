import { useEffect, useRef } from "react";
import s from "./HeroStage3D.module.scss";
import { SHAPES, getShapeConfig } from "../../app/shapes.config";
import { useTheme } from "../../hooks/useTheme";

export default function HeroStage3D({ activeShapeKey, onSelectShape }) {
  const { theme } = useTheme();
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const initialThemeRef = useRef(theme);

  const shapeConfig = getShapeConfig(activeShapeKey) ?? SHAPES[0];
  const initFn = shapeConfig.initFn;

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl || !initFn) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const api = initFn({
      mountEl,
      initialTheme: initialThemeRef.current,
      initialMaterialMode: "solid",
      autoRotate: !prefersReduced,
      enableZoom: false,
      heroFraming: true,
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

  return (
    <div
      className={s.stageFrame}
      aria-label={`Panggung 3D ${shapeConfig.title}`}
    >
      {/* Interactive WebGL Canvas */}
      <div className={s.canvasArea}>
        <div ref={mountRef} className={s.canvasMount} />
      </div>

      {/* Compact 8-Shape Selector */}
      <div className={s.selectorBar}>
        <div
          className={s.shapeTabs}
          role="group"
          aria-label="Pilih bangun ruang di panggung 3D"
        >
          {SHAPES.map((shape) => {
            const active = shape.key === shapeConfig.key;
            return (
              <button
                key={shape.key}
                type="button"
                onClick={() => onSelectShape(shape.key)}
                aria-pressed={active}
                className={`${s.shapeTab} ${active ? s.shapeTabActive : ""}`}
              >
                {shape.title}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
