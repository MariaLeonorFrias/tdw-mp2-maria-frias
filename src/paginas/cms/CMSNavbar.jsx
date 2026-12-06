
import React from "react";
import { Link, NavLink } from "react-router-dom";
import styles from "../cms_css/CMSNavbar.module.css";
import logotipo from "../../images/logotipo.png";

function CMSNavbar({
                     onLogout,
                     user,
                     isOpen,
                     onToggle,
                     onMouseEnter,
                     onMouseLeave,
                   }) {
  const portfolioNavigation = [
    { label: "Homepage", path: "/cms/homepage", icon: "fa-house" },
    { label: "Sobre", path: "/cms/sobre", icon: "fa-user" },
    { label: "Projetos", path: "/cms/projetos", icon: "fa-folder-open" },
    {
      label: "Experiências",
      path: "/cms/experiencias",
      icon: "fa-briefcase",
    },
  ];

  const resourcesNavigation = [
    { label: "Learning Hub", path: "/cms/livros", icon: "fa-book-open" },
  ];

  const displayName = user?.displayName || "Maria Leonor Frias";

  const initials = displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();

  const navLinkClass = ({ isActive }) =>
      `${styles.navLink} ${isActive ? styles.active : ""}`;

  const renderNavigationItem = (item) => (
      <NavLink
          key={item.path}
          to={item.path}
          className={navLinkClass}
          title={!isOpen ? item.label : undefined}
      >
        <i
            className={`fa-solid ${item.icon} ${styles.navIcon}`}
            aria-hidden="true"
        />

        {isOpen && <span className={styles.navLabel}>{item.label}</span>}
      </NavLink>
  );

  return (
      <aside
          className={`${styles.sidebar} ${
              isOpen ? styles.expanded : styles.collapsed
          }`}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
      >

        {/* Identidade e botão de controlo */}
        <div className={styles.brandArea}>
          <Link
              to="/cms"
              className={styles.brand}
              title="Career Hub"
          >
            <img
                src={logotipo}
                alt="Logótipo Career Hub"
                className={styles.brandLogo}
            />
            {isOpen && (
                <span className={styles.brandName}>
        Portefólio Hub<span className={styles.brandDot}>.</span>
      </span>
            )}
          </Link>

          {isOpen && (

              <button
                  type="button"
                  className={styles.toggleButton}
                  onClick={onToggle}
                  aria-label={isOpen ? "Recolher menu" : "Expandir menu"}
                  aria-expanded={isOpen}
                  title={isOpen ? "Recolher menu" : "Expandir menu"}
              >
                <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <path d={isOpen ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
                </svg>
              </button>

          )}
        </div>

        {/* Navegação */}
        <nav className={styles.navigation}>
          <div className={styles.navigationGroup}>
            {isOpen && <p className={styles.sectionLabel}>Geral</p>}

            <NavLink
                to="/cms"
                end
                className={navLinkClass}
                title={!isOpen ? "Dashboard" : undefined}
            >
              <i
                  className={`fa-solid fa-chart-pie ${styles.navIcon}`}
                  aria-hidden="true"
              />
              {isOpen && <span className={styles.navLabel}>Dashboard</span>}
            </NavLink>
          </div>

          <div className={styles.navigationGroup}>
            {isOpen && (
                <p className={styles.sectionLabel}>Gestão de Portefólio</p>
            )}

            {!isOpen && <div className={styles.collapsedDivider} />}

            {portfolioNavigation.map(renderNavigationItem)}
          </div>

          <div className={styles.navigationGroup}>
            {isOpen && <p className={styles.sectionLabel}>Recursos</p>}

            {!isOpen && <div className={styles.collapsedDivider} />}

            {resourcesNavigation.map(renderNavigationItem)}
          </div>
        </nav>

        {/* Perfil e ações */}
        <div className={styles.footer}>
          <Link
              to="/cms/biblioteca"
              className={styles.profile}
              title={!isOpen ? "Perfil" : undefined}
          >
            <div className={styles.avatar}>
              {user?.photoURL ? (
                  <img src={user.photoURL} alt="" />
              ) : (
                  <span>{initials}</span>
              )}
            </div>

            {isOpen && (
                <div className={styles.profileInfo}>
                  <span className={styles.profileName}>{displayName}</span>
                  <span className={styles.profileDescription}>
                Área pessoal
              </span>
                </div>
            )}
          </Link>

          <Link
              to="/"
              className={styles.footerAction}
              title={!isOpen ? "Ver portefólio" : undefined}
          >
            <i
                className="fa-solid fa-arrow-up-right-from-square"
                aria-hidden="true"
            />
            {isOpen && <span>Ver portefólio</span>}
          </Link>

          <button
              type="button"
              onClick={onLogout}
              className={`${styles.footerAction} ${styles.logout}`}
              title={!isOpen ? "Terminar sessão" : undefined}
          >
            <i
                className="fa-solid fa-arrow-right-from-bracket"
                aria-hidden="true"
            />
            {isOpen && <span>Terminar sessão</span>}
          </button>
        </div>
      </aside>
  );
}

export default CMSNavbar;
