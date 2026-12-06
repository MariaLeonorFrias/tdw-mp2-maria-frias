
import React from "react";
import { Link, useLocation } from "react-router-dom";
import styles from "./Footer.module.css";

function Footer() {
  const isHomepage = useLocation().pathname === "/";
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { label: "Início", path: "/" },
    { label: "Sobre mim", path: "/sobre" },
    { label: "Projetos", path: "/projetos" },
    { label: "Experiências", path: "/experiencias" },
  ];

  return (
      <footer
          className={`${styles.footer} ${
              isHomepage ? styles.footerHome : styles.footerDefault
          }`}
      >
        <div className={styles.footerInner}>
          <div className={styles.brandRow}>
            <Link to="/" className={styles.footerBrand}>
              MLF Portfolio
            </Link>
          </div>

          <div className={styles.footerMain}>
            <h2 className={styles.footerTitle}>
              Communication and{" "}
              <span>Web Technologies</span>
              <br />
              Academic Portfolio
            </h2>

            <div className={styles.footerMeta}>
              <span>{currentYear}</span>
              <span className={styles.metaSeparator}>/</span>
              <span>Portugal</span>
            </div>
          </div>

          <div className={styles.footerInfo}>
            <div className={styles.footerColumns}>
              <div>
                <span className={styles.footerLabel}>Contacto</span>
                <a
                    href="mailto:marialeonorfrias@ua.pt"
                    className={styles.footerEmail}
                >
                  marialeonorfrias@ua.pt
                </a>
              </div>

              <div>
                <span className={styles.footerLabel}>Explorar</span>
                <nav
                    aria-label="Navegação do rodapé"
                    className={styles.footerLinks}
                >
                  {footerLinks.map((link) => (
                      <Link key={link.path} to={link.path}>
                        {link.label}
                      </Link>
                  ))}
                </nav>
              </div>

              <div className={styles.footerCredits}>
                <span className={styles.footerLabel}>Créditos</span>
                <p>
                  Designed &amp; Developed
                  <br />
                  by Maria Leonor Frias
                </p>
              </div>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <p>© {currentYear} Maria Leonor Frias. All rights reserved.</p>
            <Link to="/">Back to top ↑</Link>
          </div>
        </div>
      </footer>
  );
}

export default Footer;
