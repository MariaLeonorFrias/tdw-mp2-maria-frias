// paginas/Emergencias.jsx - VERSÃO FINAL PERFEITA
import React, { useEffect, useState } from "react";
import ListaUrgencias from "./components/Lista_Emergencias";
import supabase from "../supabase/supabaseClient";

function Emergencias() {
    const [urgencias, setUrgencias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDistritos, setSelectedDistritos] = useState([]);
    const [showDistritos, setShowDistritos] = useState(false);


    const distritos = [
        "Aveiro", "Beja", "Braga", "Bragança", "Castelo Branco",
        "Coimbra", "Évora", "Faro", "Guarda", "Leiria",
        "Lisboa", "Porto", "Santarém", "Viana do Castelo", "Vila Real", "Viseu"
    ];

    useEffect(() => {
        supabase
            .from("urgencias")
            .select("*")
            .then(({data, error}) => {
                console.log("📊 DATA:", data?.length || 0);
                console.log("📊 ERROR:", error);
                setUrgencias(data || []);
                setLoading(false);
            });
    }, []);

    const urgenciasFiltradas = urgencias.filter((u) => {
        const term = searchTerm.toLowerCase().trim();
        if (term && !`${u.nome || ""} ${u.distrito || ""}`.toLowerCase().includes(term)) {
            return false;
        }
        if (selectedDistritos.length > 0 && !selectedDistritos.includes(u.distrito || "")) {
            return false;
        }

        return true;
    });

    const limparFiltros = () => {
        setSearchTerm("");
        setSelectedDistritos([]);

        setShowDistritos(false);
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500"> Carregando emergências...</div>;
    if (urgencias.length === 0) return <div className="min-h-screen flex items-center justify-center text-gray-500"> Sem dados na base de dados</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">

            {/* HEADER */}
            {/* Secção de topo (mantida) */}
            <section className="bg-gradient-to-r from-red-600 to-red-700 text-white py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                            <i className="fas fa-exclamation-circle text-4xl"></i>
                        </div>
                        <div>
                            <h1 className="text-4xl tracking-tight font-bold">
                                Serviço de Urgência
                            </h1>
                            <p className="text-red-100 text-lg mt-2">
                                Serviço disponível 24h em Portugal
                            </p>
                        </div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20">
                        <p className="text-lg leading-relaxed">
                            <strong>
                                Em caso de emergência grave, contacta imediatamente a clínica
                                mais próxima.{" "}
                            </strong>
                            O tempo pode ser crítico em situações de urgência.
                        </p>
                    </div>
                </div>
            </section>

            {/* FILTROS COMPLETOS */
            }
            <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-10">
                <div
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col lg:flex-row gap-4 lg:items-center">
                    {/* SEARCH + LUPA */}
                    <div className="relative flex-1">
                        <i className="fas fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg"/>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Pesquisar por nome ou distrito..."
                            className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500"
                        />
                    </div>

                    {/* FILTROS COMPACTOS */}
                    <div className="flex items-center gap-3 flex-wrap">
                        {/* DISTRITOS */}
                        <div className="relative">
                            <button
                                onClick={() => setShowDistritos(!showDistritos)}
                                className="flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-xl border-2 border-gray-200 bg-white hover:bg-gray-50 hover:border-red-300 transition-all"
                            >
                                <i className="fas fa-map-marker-alt text-red-500"/>
                                <span>
                                        {selectedDistritos.length > 0
                                            ? `${selectedDistritos.length} dist(s)`
                                            : "Todos distritos"
                                        }
                                    </span>
                                <i className={`fas fa-chevron-down transition-transform ${showDistritos ? 'rotate-180' : ''}`}/>
                            </button>

                            {/* DROPDOWN */}
                            {showDistritos && (
                                <div
                                    className="absolute right-0 mt-2 w-72 bg-white border-2 border-gray-200 rounded-2xl shadow-xl py-2 z-50 max-h-80 overflow-y-auto">
                                    {distritos.map((d) => {
                                        const checked = selectedDistritos.includes(d);
                                        return (
                                            <button
                                                key={d}
                                                onClick={() => setSelectedDistritos((prev) =>
                                                    checked
                                                        ? prev.filter((x) => x !== d)
                                                        : [...prev, d]
                                                )}
                                                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-all"
                                            >
                                                    <span
                                                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                                                            checked
                                                                ? "bg-red-500 border-red-500 text-white"
                                                                : "border-gray-300 bg-white"
                                                        }`}>
                                                        {checked ? '✓' : ''}
                                                    </span>
                                                <span className="text-left flex-1">{d}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* DISPONIBILIDADE */}


                        {/* LIMPAR */}
                        <button
                            onClick={limparFiltros}
                            className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-bold hover:shadow-lg hover:from-red-600 hover:to-red-700 transition-all"
                        >
                            Limpar
                        </button>
                    </div>
                </div>
            </div>

            {/* LISTA */}
            {urgenciasFiltradas.length === 0 ? (
                <section className="py-20 text-center">
                    <div className="max-w-md mx-auto">
                        <i className="fas fa-search text-6xl text-gray-300 mb-6"/>
                        <h2 className="text-2xl font-bold text-gray-700 mb-4">Nenhum resultado</h2>
                        <p className="text-gray-500 mb-8">Tenta ajustar os filtros </p>

                    </div>
                </section>
            ) : (
                <ListaUrgencias urgencias={urgenciasFiltradas}/>
            )}
        </div>
    );
}

export default Emergencias;
