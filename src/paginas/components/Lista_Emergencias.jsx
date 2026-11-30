// paginas/components/Lista_Emergencias.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

function ListaUrgencias({ urgencias }) {
    const navigate = useNavigate();

    if (!urgencias || urgencias.length === 0) return null;

    return (
        <section className="py-16">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {urgencias.map((item) => {
                        const nome = item.nome?.trim() || "Serviço de urgência veterinária";
                        const coordsText = typeof item.latitude === "number" && typeof item.longitude === "number"
                            ? `${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}`
                            : "Coordenadas não disponíveis";
                        const distrito = item.distrito?.trim() || "Distrito não indicado";
                        const telefone = item.telefone?.trim() || null;
                        const horario = item.horario?.trim() || "Horário não especificado";
                        const is24h = item.is24h === true;

                        return (
                            <article
                                key={item.id}
                                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border-2 border-red-100 hover:border-red-300"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-xl text-gray-800 mb-2 font-bold line-clamp-2">
                                            {nome}
                                        </h3>
                                        <div className="flex flex-col gap-1 text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <i className="fas fa-map-marker-alt text-red-500"/>
                                                <span>{distrito}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                📍 {coordsText}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mb-6 pb-4 border-b border-gray-100">
                                    <div className="flex items-center gap-2 text-green-600 mb-2">
                                        <i className="fas fa-clock"/>
                                        <span className="font-semibold">
                                            {is24h ? "🟢 Aberto 24h" : horario}
                                        </span>
                                    </div>
                                    {!is24h && (
                                        <p className="text-xs text-gray-500 pl-6">Horário: {horario}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-3">
                                    <button
                                        type="button"
                                        onClick={() => navigate("/mapa")}
                                        className="inline-flex items-center justify-center gap-2 w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 hover:shadow-lg transition-all font-semibold"
                                    >
                                        <i className="fas fa-globe"/> Ver mapa
                                    </button>
                                    {telefone ? (
                                        <a
                                            href={`tel:${telefone}`}
                                            className="inline-flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl hover:shadow-lg transition-all font-semibold"
                                        >
                                            <i className="fas fa-phone"/> {telefone}
                                        </a>
                                    ) : (
                                        <p className="text-xs text-gray-400 text-center py-3">
                                            Contacto não disponível
                                        </p>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default ListaUrgencias;
