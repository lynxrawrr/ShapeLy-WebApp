import { useEffect, useRef } from "react";
import s from "./HeroStage3D.module.scss";
import { initCube } from "../../shapes/cube/initCube";
import { useTheme } from "../../hooks/useTheme";

export default function HeroStage3D() {
  const { theme } = useTheme();
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const initialThemeRef = useRef(theme);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const api = initCube({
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
  }, []);

  useEffect(() => {
    initialThemeRef.current = theme;
    apiRef.current?.setTheme?.(theme);
  }, [theme]);

  return (
    <div
      className={s.stage}
      aria-label="Model 3D Kubus interaktif, seret untuk memutar"
    >
      <div ref={mountRef} className={s.canvasMount} />
    </div>
  );
}
