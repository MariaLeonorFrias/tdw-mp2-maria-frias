import React from "react";
import { Link, useLocation } from "react-router-dom";
import homeStyles from "./Homepage.module.css";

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
      className={
        isHomepage ? homeStyles.homeFooter : "relative overflow-hidden bg-black text-white"
      }
    >
      <div
        className={
          isHomepage ? homeStyles.homeFooterInner : "mx-auto max-w-[1600px] px-6 md:px-12 lg:px-16"
        }
      >
        {/* Identificação */}
        <div className={isHomepage ? "flex justify-end pt-8" : "flex justify-end pt-8 md:pt-10"}>
          <Link
            to="/"
            className={
              isHomepage
                ? homeStyles.homeFooterBrand
                : "text-[10px] font-medium uppercase tracking-wider text-white transition-colors duration-300 hover:text-[#879EB6]"
            }
          >
            MLF Portfolio
          </Link>
        </div>

        {/* Título principal */}
        <div
          className={
            isHomepage
              ? "flex min-h-[260px] flex-col justify-center py-14"
              : "flex min-h-[300px] flex-col justify-center py-16 md:min-h-[390px] md:py-24"
          }
        >
          <h2
            className={
              isHomepage
                ? homeStyles.homeFooterTitle
                : "max-w-3xl text-3xl font-medium leading-[1.15] tracking-tight sm:text-4xl md:text-5xl lg:text-[56px]"
            }
          >
            Communication and{" "}
            <span className={isHomepage ? homeStyles.homeFooterAccent : "text-[#879EB6]"}>
              Web Technologies
            </span>
            <br />
            Academic Portfolio
          </h2>

          <div
            className={
              isHomepage
                ? homeStyles.homeFooterMeta
                : "mt-7 flex items-center gap-3 text-xs text-gray-300"
            }
          >
            {!isHomepage && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
            <span>{currentYear}</span>
            <span className={isHomepage ? "" : "text-gray-600"}>/</span>
            <span>Portugal</span>
          </div>
        </div>

        {/* Informação e navegação */}
        <div className={isHomepage ? "pt-5" : "border-t border-white/20 py-8 md:py-10"}>
          <div
            className={
              isHomepage
                ? homeStyles.homeFooterColumns
                : "grid grid-cols-1 gap-10 md:grid-cols-3 md:items-end"
            }
          >
            {/* Contacto */}
            <div>
              <span
                className={
                  isHomepage
                    ? homeStyles.homeFooterLabel
                    : "mb-3 block text-[10px] uppercase tracking-[0.18em] text-gray-500"
                }
              >
                Contacto
              </span>

              <a
                href="mailto:marialeonorfrias@ua.pt"
                className={
                  isHomepage
                    ? homeStyles.homeFooterEmail
                    : "text-sm text-gray-300 transition-colors duration-300 hover:text-[#879EB6]"
                }
              >
                marialeonorfrias@ua.pt
              </a>
            </div>

            {/* Navegação */}
            <div>
              <span
                className={
                  isHomepage
                    ? homeStyles.homeFooterLabel
                    : "mb-3 block text-[10px] uppercase tracking-[0.18em] text-gray-500"
                }
              >
                Explorar
              </span>

              <nav
                aria-label="Navegação do rodapé"
                className={
                  isHomepage ? homeStyles.homeFooterLinks : "flex flex-wrap gap-x-5 gap-y-3"
                }
              >
                {footerLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={
                      isHomepage
                        ? homeStyles.homeFooterLink
                        : "text-sm text-gray-300 transition-colors duration-300 hover:text-[#879EB6]"
                    }
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Autoria */}
            <div className={isHomepage ? "" : "md:text-right"}>
              <span
                className={
                  isHomepage
                    ? homeStyles.homeFooterLabel
                    : "mb-3 block text-[10px] uppercase tracking-[0.18em] text-gray-500"
                }
              >
                Créditos
              </span>

              <p
                className={
                  isHomepage ? homeStyles.homeFooterLink : "text-sm leading-relaxed text-gray-300"
                }
              >
                Designed &amp; Developed
                <br />
                by Maria Leonor Frias
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé inferior */}
        <div
          className={
            isHomepage
              ? homeStyles.homeFooterBottom
              : "flex flex-col gap-3 border-t border-white/10 py-5 text-[10px] text-gray-500 sm:flex-row sm:items-center sm:justify-between"
          }
        >
          <p>© {currentYear} Maria Leonor Frias. All rights reserved.</p>

          <Link
            to="/"
            className="w-fit uppercase tracking-wider transition-colors duration-300 hover:text-white"
          >
            Back to top ↑
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
