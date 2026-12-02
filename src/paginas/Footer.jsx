
import React from "react";
import { Link } from "react-router-dom";

function Footer() {
    const currentYear = new Date().getFullYear();

    const footerLinks = [
        { label: "Início", path: "/" },
        { label: "Sobre mim", path: "/sobre" },
        { label: "Projetos", path: "/projetos" },
        { label: "Experiências", path: "/experiencias" },
    ];

    return (
        <footer className="relative overflow-hidden bg-black text-white">
            <div className="mx-auto max-w-[1600px] px-6 md:px-12 lg:px-16">

                {/* Identificação */}
                <div className="flex justify-end pt-8 md:pt-10">
                    <Link
                        to="/"
                        className="text-[10px] font-medium uppercase tracking-wider text-white transition-colors duration-300 hover:text-[#879EB6]"
                    >
                        MLF Portfolio
                    </Link>
                </div>

                {/* Título principal */}
                <div className="flex min-h-[300px] flex-col justify-center py-16 md:min-h-[390px] md:py-24">
                    <h2 className="max-w-3xl text-3xl font-medium leading-[1.15] tracking-tight sm:text-4xl md:text-5xl lg:text-[56px]">
                        Communication and{" "}
                        <span className="text-[#879EB6]">
                            Web Technologies
                        </span>
                        <br />
                        Academic Portfolio
                    </h2>

                    <div className="mt-7 flex items-center gap-3 text-xs text-gray-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        <span>{currentYear}</span>
                        <span className="text-gray-600">/</span>
                        <span>Portugal</span>
                    </div>
                </div>

                {/* Informação e navegação */}
                <div className="border-t border-white/20 py-8 md:py-10">
                    <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:items-end">

                        {/* Contacto */}
                        <div>
                            <span className="mb-3 block text-[10px] uppercase tracking-[0.18em] text-gray-500">
                                Contacto
                            </span>

                            <a
                                href="mailto:marialeonorfrias@ua.pt"
                                className="text-sm text-gray-300 transition-colors duration-300 hover:text-[#879EB6]"
                            >
                                marialeonorfrias@ua.pt
                            </a>
                        </div>

                        {/* Navegação */}
                        <div>
                            <span className="mb-3 block text-[10px] uppercase tracking-[0.18em] text-gray-500">
                                Explorar
                            </span>

                            <nav
                                aria-label="Navegação do rodapé"
                                className="flex flex-wrap gap-x-5 gap-y-3"
                            >
                                {footerLinks.map((link) => (
                                    <Link
                                        key={link.path}
                                        to={link.path}
                                        className="text-sm text-gray-300 transition-colors duration-300 hover:text-[#879EB6]"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </nav>
                        </div>

                        {/* Autoria */}
                        <div className="md:text-right">
                            <span className="mb-3 block text-[10px] uppercase tracking-[0.18em] text-gray-500">
                                Créditos
                            </span>

                            <p className="text-sm leading-relaxed text-gray-300">
                                Designed &amp; Developed
                                <br />
                                by Maria Leonor Frias
                            </p>
                        </div>
                    </div>
                </div>

                {/* Rodapé inferior */}
                <div className="flex flex-col gap-3 border-t border-white/10 py-5 text-[10px] text-gray-500 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {currentYear} Maria Leonor Frias. All rights reserved.
                    </p>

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
