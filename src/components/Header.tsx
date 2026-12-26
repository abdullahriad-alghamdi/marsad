import React, { useState, useEffect, useRef } from "react";
import type { HeaderProps, Page } from "../types/types.ts";
import {
  FiClock,
  FiSun,
  FiMoon,
  FiMenu,
  FiHome,
  FiFileText,
  FiLink,
} from "react-icons/fi";

const Header: React.FC<HeaderProps> = ({
  theme,
  onThemeToggle,
  onClockToggle,
  currentPage,
  onNavigate,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the mobile side menu whenever a page becomes active
  useEffect(() => {
    setIsMenuOpen(false);
  }, [currentPage]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleMenuToggle = () => setIsMenuOpen((prev) => !prev);

  const handleNavigation = (page: Page) => {
    onNavigate(page);
    setIsMenuOpen(false);
  };

  const handleClockClick = () => {
    onClockToggle();
    setIsMenuOpen(false);
  };

  const handleThemeClick = () => {
    onThemeToggle();
    setIsMenuOpen(false);
  };

  const themeIcon =
    theme === "dark" ? (
      <FiSun  />
    ) : (
      <FiMoon  />
    );

  const navButtons = [
    { page: "dashboard" as Page, icon: FiHome, label: "لوحة التحكم" },
    { page: "reports" as Page, icon: FiFileText, label: "التقرير اليومي" },
    { page: "links" as Page, icon: FiLink, label: "الروابط المهمة" },
  ];

  return (
    <header className="header">
      <div className="header__brand">
        <h1 className="header__title">
          مرصد
        </h1>
      </div>

      <nav className="header__nav">
        {navButtons.map((nav) => (
          <button
            key={nav.page}
            onClick={() => onNavigate(nav.page)}
            className={`header__nav-btn ${currentPage === nav.page ? "is-active" : ""}`}
          >
            <nav.icon />
            <span>{nav.label}</span>
          </button>
        ))}
      </nav>

      <div className="header__actions">
        {/* Desktop Icons */}
        <div className="header__desktop-actions">
          {currentPage === "dashboard" && (
            <button
              onClick={onClockToggle}
              className="icon-btn"
              aria-label="Toggle Clock"
              title="Toggle Clock"
            >
              <FiClock  />
            </button>
          )}
          <button
            onClick={onThemeToggle}
            className="icon-btn"
            aria-label="Toggle Theme"
            title="Toggle Theme"
          >
            {themeIcon}
          </button>
        </div>

        {/* Mobile Burger Menu */}
        <div ref={menuRef} className="header__mobile">
          <button
            onClick={handleMenuToggle}
            className="icon-btn"
            aria-label="Open Menu"
            aria-expanded={isMenuOpen}
          >
            <FiMenu  />
          </button>

          {isMenuOpen && (
            <div className="mobile-menu">
              <ul className="mobile-menu__list">
                {navButtons.filter((nav) => nav.page !== currentPage).map((nav) => (
                  <li key={nav.page}>
                    <button
                      onClick={() => handleNavigation(nav.page)}
                      className="mobile-menu__item"
                    >
                      <nav.icon />
                      <span>{nav.label}</span>
                    </button>
                  </li>
                ))}
                <div className="mobile-menu__divider"></div>
                {currentPage === "dashboard" && (
                  <li>
                    <button
                      onClick={handleClockClick}
                      className="mobile-menu__item"
                    >
                      <FiClock />
                      <span>تبديل الساعة</span>
                    </button>
                  </li>
                )}
                <li>
                  <button
                    onClick={handleThemeClick}
                    className="mobile-menu__item"
                  >
                    {theme === "dark" ? (
                      <FiSun />
                    ) : (
                      <FiMoon />
                    )}
                    <span>تبديل المظهر</span>
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default React.memo(Header);
