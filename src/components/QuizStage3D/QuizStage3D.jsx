import { useEffect, useRef } from "react";
import { FiRefreshCw } from "react-icons/fi";
import s from "./QuizStage3D.module.scss";
import { getShapeConfig, SHAPES } from "../../app/shapes.config";
import { useTheme } from "../../hooks/useTheme";

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function QuizStage3D({
  questionId,
  shapeKey,
  dimensions = null,
  materialMode = "solid",
  initialProgress = 0,
  targetProgress = 0,
}) {
  const { theme } = useTheme();
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const initialThemeRef = useRef(theme);
  const initialModeRef = useRef(materialMode);
  const initialDimsRef = useRef(dimensions);
  const initialProgressRef = useRef(initialProgress);
  const currentProgressRef = useRef(initialProgress);
  const tweenRafRef = useRef(0);

  const shapeConfig = getShapeConfig(shapeKey) ?? SHAPES[0];
  const initFn = shapeConfig.initFn;

  useEffect(() => {
    initialModeRef.current = materialMode;
    initialDimsRef.current = dimensions;
    initialProgressRef.current = initialProgress;
  }, [materialMode, dimensions, initialProgress, questionId]);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl || !initFn) return;

    const api = initFn({
      mountEl,
      initialTheme: initialThemeRef.current,
      initialMaterialMode: initialModeRef.current,
      initialDimensions: initialDimsRef.current ?? undefined,
      autoRotate: false,
      enableZoom: false,
      heroFraming: false,
    });

    apiRef.current = api;
    currentProgressRef.current = initialProgressRef.current;
    api?.setProgress?.(initialProgressRef.current);
    if (initialProgressRef.current > 0.5) {
      api?.zoomIn?.();
      api?.zoomIn?.();
    }

    return () => {
      cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = 0;
      api?.destroy?.();
      if (apiRef.current === api) {
        apiRef.current = null;
      }
    };
  }, [initFn, questionId]);

  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;

    const startVal = currentProgressRef.current;
    const endVal = targetProgress;
    if (Math.abs(startVal - endVal) < 0.001) return;

    cancelAnimationFrame(tweenRafRef.current);
    tweenRafRef.current = 0;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      currentProgressRef.current = endVal;
      api.setProgress?.(endVal);
      return;
    }

    const durationMs = 850;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / durationMs);
      const eased = easeInOutCubic(ratio);
      const nextVal = startVal + (endVal - startVal) * eased;

      currentProgressRef.current = nextVal;
      apiRef.current?.setProgress?.(nextVal);

      if (ratio < 1) {
        tweenRafRef.current = requestAnimationFrame(step);
      } else {
        tweenRafRef.current = 0;
      }
    }

    tweenRafRef.current = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = 0;
    };
  }, [targetProgress, questionId]);

  useEffect(() => {
    initialThemeRef.current = theme;
    apiRef.current?.setTheme?.(theme);
  }, [theme]);

  return (
    <div className={s.frame} aria-label="Panggung visualisasi 3D soal kuis">
      <div ref={mountRef} className={s.canvasMount} />
      <button
        type="button"
        className={s.resetBtn}
        onClick={() => {
          apiRef.current?.resetView?.();
          if (initialProgressRef.current > 0.5) {
            apiRef.current?.zoomIn?.();
            apiRef.current?.zoomIn?.();
          }
        }}
        aria-label="Reset sudut kamera"
      >
        <FiRefreshCw size={14} aria-hidden="true" />
        <span>Reset Sudut</span>
      </button>
    </div>
  );
}
