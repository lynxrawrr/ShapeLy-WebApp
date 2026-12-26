import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FiHome,
  FiBox,
  FiInfo,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
} from "react-icons/fi";

import s from "./Navbar.module.scss";
import { useHideOnScrollMotion } from "../../hooks/useHideOnScrollMotion";
import { useTheme } from "../../hooks/useTheme";

export default function Navbar() {
  const [openPath, setOpenPath] = useState(null);
  const location = useLocation();
  const menuBtnRef = useRef(null);
  const { theme, toggleTheme } = useTheme();

  const open = openPath === location.pathname;
  const hidden = useHideOnScrollMotion({ threshold: 10, topOffset: 10 });
  const shouldHide = hidden && !open;

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setOpenPath(null);
        menuBtnRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const toggleMenu = () => {
    setOpenPath((prev) =>
      prev === location.pathname ? null : location.pathname
    );
  };

  const closeMenu = () => setOpenPath(null);

  const themeLabel =
    theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap";

  return (
    <>
      <header className={`${s.header} ${shouldHide ? s.headerHidden : ""}`}>
        <div className={`container ${s.inner}`}>
          <NavLink to="/" className={s.brand}>
            ShapeLy<span className={s.dot}>.</span>
          </NavLink>

          <nav className={s.nav} aria-label="Navigasi utama">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? s.active : s.link)}
            >
              Beranda
            </NavLink>

            <NavLink
              to="/shapes"
              className={({ isActive }) => (isActive ? s.active : s.link)}
            >
              Katalog
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) => (isActive ? s.active : s.link)}
            >
              Tentang
            </NavLink>

            <button
              type="button"
              className={s.themeBtn}
              onClick={toggleTheme}
              aria-label={themeLabel}
              aria-pressed={theme === "dark"}
              title={themeLabel}
            >
              {theme === "dark" ? (
                <FiSun size={18} aria-hidden="true" />
              ) : (
                <FiMoon size={18} aria-hidden="true" />
              )}
            </button>
          </nav>

          <div className={s.mobileActions}>
            <button
              type="button"
              className={s.themeBtn}
              onClick={toggleTheme}
              aria-label={themeLabel}
              aria-pressed={theme === "dark"}
              title={themeLabel}
            >
              {theme === "dark" ? (
                <FiSun size={18} aria-hidden="true" />
              ) : (
                <FiMoon size={18} aria-hidden="true" />
              )}
            </button>

            <button
              ref={menuBtnRef}
              type="button"
              className={s.menuBtn}
              onClick={toggleMenu}
              aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
              aria-expanded={open}
              aria-controls="mobile-nav-panel"
            >
              {open ? (
                <FiX size={22} aria-hidden="true" />
              ) : (
                <FiMenu size={22} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <nav
          id="mobile-nav-panel"
          aria-label="Navigasi mobile"
          aria-hidden={!open}
          className={`${s.mobilePanel} ${open ? s.open : ""}`}
        >
          <div className={s.mobileInner}>
            <NavLink
              to="/"
              end
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
              className={({ isActive }) =>
                `${s.mobileLink} ${isActive ? s.mobileActive : ""}`
              }
            >
              <FiHome aria-hidden="true" /> Beranda
            </NavLink>

            <NavLink
              to="/shapes"
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
              className={({ isActive }) =>
                `${s.mobileLink} ${isActive ? s.mobileActive : ""}`
              }
            >
              <FiBox aria-hidden="true" /> Katalog
            </NavLink>

            <NavLink
              to="/about"
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
              className={({ isActive }) =>
                `${s.mobileLink} ${isActive ? s.mobileActive : ""}`
              }
            >
              <FiInfo aria-hidden="true" /> Tentang
            </NavLink>
          </div>
        </nav>
      </header>

      <div
        className={`${s.overlay} ${open ? s.overlayOpen : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />
    </>
  );
}
