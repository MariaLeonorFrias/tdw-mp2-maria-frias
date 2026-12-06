
import React from "react";
import { Link } from "react-router-dom";
import { ASSETS } from "../supabase/assets.js";
export default function Pagina404({
                                      message = "Esta página ainda está em desenvolvimento ou não existe.",
                                      buttonText = "Voltar à Homepage",
                                      buttonTo = "/",
                                  }) {
    return (
        <main className="min-h-[75vh] flex flex-col items-center justify-center px-6 py-16 text-center">

            {/* Logótipo */}
            <Link to="/" className="mb-12">
                <img
                    src={ASSETS.logo}
                    alt="MLF Portefólio"
                />
            </Link>

            {/* Conteúdo */}
            <div className="max-w-lg">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#879EB6]">
                    Erro 404
                </p>

                <h1 className="mt-4 text-3xl md:text-4xl font-semibold text-gray-900">
                    Ups! Parece que nos perdemos.
                </h1>

                <p className="mt-5 text-base leading-7 text-gray-500">
                    {message}
                </p>

                {/* Botão de regresso */}
                <Link
                    to={buttonTo}
                    className="inline-flex items-center justify-center mt-8 px-7 py-3 rounded-full bg-[#879EB6] text-white text-sm font-medium transition hover:bg-[#7189A3] hover:-translate-y-0.5"
                >
                    {buttonText}
                </Link>
            </div>

            {/* Elemento decorativo */}
            <p className="mt-16 text-xs text-gray-400">
                Career Hub · Maria Leonor Frias
            </p>
        </main>
    );
}
