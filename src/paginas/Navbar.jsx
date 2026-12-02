
import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar({ user, isAuthorized, onLogout }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const profileMenuRef = useRef(null);

    // Fechar menu de perfil ao clicar fora ou carregar em Escape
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
        `text-sm font-medium transition-colors duration-200 ${
            isActive
                ? "text-[#879EB6]"
                : "text-gray-700 hover:text-[#879EB6]"
        }`;

    const navigationLinks = (
        <>
            <NavLink
                to="/sobre"
                onClick={closeMenus}
                className={navLinkClass}
            >
                Sobre mim
            </NavLink>

            <NavLink
                to="/projetos"
                onClick={closeMenus}
                className={navLinkClass}
            >
                Projetos
            </NavLink>

            <NavLink
                to="/experiencias"
                onClick={closeMenus}
                className={navLinkClass}
            >
                Experiências
            </NavLink>
        </>
    );

    return (
        <header className="sticky top-0 z-50 border-b border-gray-100 bg-white">
            <div className="mx-auto max-w-7xl px-6">
                <div className="flex min-h-[76px] items-center justify-between">

                    {/* LOGÓTIPO / NOME */}
                    <Link
                        to="/"
                        onClick={closeMenus}
                        className="text-xl md:text-2xl font-bold tracking-tight text-black"
                    >
                        MariaLeonorFrias
                    </Link>

                    {/* NAVEGAÇÃO DESKTOP + PERFIL */}
                    <div className="flex items-center gap-8">

                        <nav
                            aria-label="Navegação principal"
                            className="hidden md:flex items-center gap-8"
                        >
                            {navigationLinks}
                        </nav>

                        {/* MENU DE PERFIL */}
                        <div className="relative" ref={profileMenuRef}>
                            <button
                                type="button"
                                onClick={() => setMenuOpen((open) => !open)}
                                aria-label="Abrir menu de perfil"
                                aria-haspopup="menu"
                                aria-expanded={menuOpen}
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-700 transition hover:border-[#879EB6] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#879EB6]"
                            >
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="h-5 w-5"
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
                                <div
                                    role="menu"
                                    className="absolute right-0 mt-2 w-52 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg"
                                >
                                    {!user ? (
                                        <>
                                            <Link
                                                role="menuitem"
                                                to="/login"
                                                onClick={closeMenus}
                                                className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                                            >
                                                Iniciar sessão
                                            </Link>

                                            <Link
                                                role="menuitem"
                                                to="/registo"
                                                onClick={closeMenus}
                                                className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                                            >
                                                Criar conta
                                            </Link>
                                        </>
                                    ) : (
                                        <>
                                            {isAuthorized && (
                                                <Link
                                                    role="menuitem"
                                                    to="/cms"
                                                    onClick={closeMenus}
                                                    className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
                                                >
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
                                                className="block w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                                            >
                                                Terminar sessão
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* BOTÃO MOBILE */}
                        <button
                            type="button"
                            onClick={() =>
                                setMobileMenuOpen((open) => !open)
                            }
                            aria-label={
                                mobileMenuOpen
                                    ? "Fechar navegação"
                                    : "Abrir navegação"
                            }
                            aria-expanded={mobileMenuOpen}
                            className="text-2xl text-gray-800 md:hidden"
                        >
                            <i
                                className={`fas ${
                                    mobileMenuOpen ? "fa-times" : "fa-bars"
                                }`}
                            />
                        </button>
                    </div>
                </div>

                {/* NAVEGAÇÃO MOBILE */}
                {mobileMenuOpen && (
                    <nav
                        aria-label="Navegação mobile"
                        className="flex flex-col gap-5 border-t border-gray-100 py-5 md:hidden"
                    >
                        {navigationLinks}
                    </nav>
                )}
            </div>
        </header>
    );
}

export default Navbar;
