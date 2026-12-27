import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FiHome,
  FiBox,
  FiCheckSquare,
  FiInfo,
  FiMenu,
  FiX,
  FiSun,
  FiMoon,
} from "react-icons/fi";
import { TbCalculator } from "react-icons/tb";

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

  const isDark = theme === "dark";
  const themeTitle = isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap";

  const renderThemeSwitch = () => (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Ubah tema gelap"
      title={themeTitle}
      className={`${s.themeSwitch} ${isDark ? s.themeSwitchDark : ""}`}
      onClick={toggleTheme}
    >
      <span className={s.switchIcons} aria-hidden="true">
        <FiSun size={12} className={s.iconSun} />
        <FiMoon size={12} className={s.iconMoon} />
      </span>
      <span className={s.switchThumb} aria-hidden="true" />
    </button>
  );

  return (
    <>
      <header className={`${s.header} ${shouldHide ? s.headerHidden : ""}`}>
        <div className={`container ${s.inner}`}>
          <NavLink to="/" className={s.brand}>
            <img
              src="/favicon-shapely.png"
              alt=""
              width={28}
              height={28}
              className={s.brandIcon}
              aria-hidden="true"
            />
            <span>
              ShapeLy<span className={s.dot}>.</span>
            </span>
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
              to="/calculator"
              className={({ isActive }) => (isActive ? s.active : s.link)}
            >
              Kalkulator
            </NavLink>

            <NavLink
              to="/quiz"
              className={({ isActive }) => (isActive ? s.active : s.link)}
            >
              Latihan
            </NavLink>

            <NavLink
              to="/about"
              className={({ isActive }) => (isActive ? s.active : s.link)}
            >
              Tentang
            </NavLink>

            {renderThemeSwitch()}
          </nav>

          <div className={s.mobileActions}>
            {renderThemeSwitch()}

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
              to="/calculator"
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
              className={({ isActive }) =>
                `${s.mobileLink} ${isActive ? s.mobileActive : ""}`
              }
            >
              <TbCalculator aria-hidden="true" /> Kalkulator
            </NavLink>

            <NavLink
              to="/quiz"
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
              className={({ isActive }) =>
                `${s.mobileLink} ${isActive ? s.mobileActive : ""}`
              }
            >
              <FiCheckSquare aria-hidden="true" /> Latihan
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
