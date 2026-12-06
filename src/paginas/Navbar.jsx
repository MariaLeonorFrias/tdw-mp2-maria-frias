
import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import styles from "./Navbar.module.css";
import { ASSETS } from "../supabase/assets.js";

function Navbar({ user, isAuthorized, onLogout }) {
  const isHomepage = useLocation().pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!profileMenuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMenus = () => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
      `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`;

  const navigationLinks = (
      <>
        <NavLink to="/sobre" onClick={closeMenus} className={navLinkClass}>
          Sobre mim
        </NavLink>
        <NavLink to="/projetos" onClick={closeMenus} className={navLinkClass}>
          Projetos
        </NavLink>
        <NavLink to="/experiencias" onClick={closeMenus} className={navLinkClass}>
          Experiências
        </NavLink>
      </>
  );

  return (
      <header className={`${styles.navbar} ${isHomepage ? styles.navbarHome : styles.navbarDefault}`}>
        <div className={styles.navbarInner}>
          <div className={styles.navbarRow}>
            <Link to="/" onClick={closeMenus} className={styles.brand}>
              <img src={ASSETS.logo} alt="Logótipo" />
              <span>MariaLeonorFrias</span>
            </Link>

            <div className={styles.navTools}>
              <nav aria-label="Navegação principal" className={styles.desktopNav}>
                {navigationLinks}
              </nav>

              <div className={styles.profileWrapper} ref={profileMenuRef}>
                <button
                    type="button"
                    onClick={() => setMenuOpen((open) => !open)}
                    aria-label="Abrir menu de perfil"
                    aria-haspopup="menu"
                    aria-expanded={menuOpen}
                    className={styles.profileButton}
                >
                  <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      className={styles.profileIcon}
                      stroke="currentColor"
                      strokeWidth="1.7"
                  >
                    <circle cx="12" cy="8" r="3.25" />
                    <path
                        d="M5.5 20c.5-3.5 2.8-5.5 6.5-5.5s6 2 6.5 5.5"
                        strokeLinecap="round"
                    />
                  </svg>
                </button>

                {menuOpen && (
                    <div role="menu" className={styles.profileDropdown}>
                      {!user ? (
                          <>
                            <Link role="menuitem" to="/login" onClick={closeMenus}>
                              Iniciar sessão
                            </Link>
                            <Link role="menuitem" to="/registo" onClick={closeMenus}>
                              Criar conta
                            </Link>
                          </>
                      ) : (
                          <>
                            {isAuthorized && (
                                <Link role="menuitem" to="/cms" onClick={closeMenus}>
                                  Área de gestão
                                </Link>
                            )}
                            <button
                                role="menuitem"
                                type="button"
                                onClick={() => {
                                  closeMenus();
                                  onLogout();
                                }}
                            >
                              Terminar sessão
                            </button>
                          </>
                      )}
                    </div>
                )}
              </div>

              <button
                  type="button"
                  onClick={() => setMobileMenuOpen((open) => !open)}
                  aria-label={mobileMenuOpen ? "Fechar navegação" : "Abrir navegação"}
                  aria-expanded={mobileMenuOpen}
                  className={styles.mobileMenuButton}
              >
                <i className={`fas ${mobileMenuOpen ? "fa-times" : "fa-bars"}`} />
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
              <nav aria-label="Navegação mobile" className={styles.mobileNav}>
                {navigationLinks}
              </nav>
          )}
        </div>
      </header>
  );
}

export default Navbar;
