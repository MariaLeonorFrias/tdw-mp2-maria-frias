import React, { useEffect, useState } from "react";
import supabase from "../../supabase/supabaseClient";
import { getBreedImages } from "../../api_imagens/animal_images.js";

function CardAnimalRaca({ breedName, species, onClose }) {
    const [details, setDetails] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(true);

    const [images, setImages] = useState([]);
    const [loadingImages, setLoadingImages] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);

    // 1) Buscar especificações da raça na Supabase
    useEffect(() => {
        const fetchBreedDetails = async () => {
            setLoadingDetails(true);

            const { data, error } = await supabase
                .from("species_breeds")
                .select("*")
                .eq("breed_name", breedName)
                .eq("species", species === "Pequeno mamífero" ? "Pequeno mamífero" : species)
                .maybeSingle();

            if (error) {
                console.error("Erro ao buscar detalhes da raça:", error);
                setDetails(null);
            } else {
                setDetails(data);
            }

            setLoadingDetails(false);
        };

        if (breedName && species) {
            fetchBreedDetails();
        }
    }, [breedName, species]);

    // 2) Buscar imagens da raça na Unsplash (várias)
    useEffect(() => {
        const fetchImages = async () => {
            if (!breedName) return;
            setLoadingImages(true);
            try {
                const urls = await getBreedImages(breedName, species, 5);
                setImages(urls);
                setCurrentIndex(0);
            } catch (e) {
                console.error("Erro ao buscar imagens da raça:", e);
                setImages([]);
            } finally {
                setLoadingImages(false);
            }
        };

        fetchImages();
    }, [breedName, species]);


    // 3) Slideshow automático das imagens
    useEffect(() => {
        if (!images.length) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % images.length);
        }, 4500); // muda de imagem a cada 4.5 segundos

        return () => clearInterval(interval);
    }, [images]);

    // Fechar ao clicar no backdrop
    const handleBackdropClick = (e) => {
        if (e.target.id === "breed-overlay-backdrop") {
            onClose();
        }
    };

    const currentImage = images[currentIndex];

    return (
        <div
            id="breed-overlay-backdrop"
            onClick={handleBackdropClick}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center px-4"
        >
            <div className="relative max-w-lg w-full bg-white rounded-3xl shadow-2xl overflow-hidden animate-[fadeIn_0.25s_ease-out]">
                {/* Botão fechar */}
                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center text-sm hover:bg-black/70 transition-colors"
                    aria-label="Fechar"
                >
                    ✕
                </button>

                {/* HEADER: Imagem + info da raça */}
                <div className="relative h-52 bg-gradient-to-br from-emerald-50 to-green-100 overflow-hidden">
                    {/* Bloco da imagem com loading + fallback */}
                    {loadingImages ? (
                        <div className="w-full h-full flex items-center justify-center bg-emerald-50">
                            <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
                        </div>
                    ) : currentImage ? (
                        <img
                            key={currentImage}
                            src={currentImage}
                            alt={breedName}
                            className="w-full h-full object-cover transition-opacity duration-700 ease-in-out"
                            onError={() => {
                                // se alguma imagem falhar, remove-a da lista
                                setImages((prev) => prev.filter((url) => url !== currentImage));
                            }}
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-emerald-50">
                            <i className="fas fa-paw text-3xl text-emerald-400 mb-1" />
                            <p className="text-xs text-emerald-700">Imagens não disponíveis</p>
                        </div>
                    )}

                    {/* Overlay escuro para o texto */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                    {/* Texto por cima da imagem */}
                    <div className="absolute bottom-4 left-4 right-4">
                        <p className="inline-flex px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100/90 text-emerald-700 backdrop-blur-sm">
                            {species}
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-white drop-shadow-lg">
                            {breedName}
                        </h2>
                    </div>

                    {/* Dots do slideshow */}
                    {images.length > 1 && (
                        <div className="absolute bottom-3 right-4 flex gap-1">
                            {images.map((url, idx) => (
                                <span
                                    key={url}
                                    className={`w-2 h-2 rounded-full transition-all ${
                                        idx === currentIndex ? "bg-white" : "bg-white/50"
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* CONTEÚDO: especificações da raça */}
                <div className="p-5 space-y-3 text-sm text-gray-700">
                    {loadingDetails && (
                        <p className="text-xs text-gray-500">
                            A carregar detalhes da raça...
                        </p>
                    )}

                    {!loadingDetails && !details && (
                        <p className="text-xs text-red-500">
                            Não foi possível carregar as especificações desta raça.
                        </p>
                    )}

                    {!loadingDetails && details && (
                        <>
                            {details.short_description && (
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    {details.short_description}
                                </p>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3">
                                    <h3 className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                                        Dieta
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-700">
                                        {details.diet}
                                    </p>
                                </div>

                                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3">
                                    <h3 className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                                        Expectativa de vida
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-700">
                                        {details.life_expectancy}
                                    </p>
                                </div>

                                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3">
                                    <h3 className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                                        Nível de energia
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-700">
                                        {details.energy_level}
                                    </p>
                                </div>

                                <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-3">
                                    <h3 className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                                        Grooming
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-700">
                                        {details.grooming}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-red-50/70 border border-red-100 rounded-xl p-3">
                                <h3 className="text-xs font-semibold text-red-800 uppercase tracking-wide">
                                    Saúde / Riscos comuns
                                </h3>
                                <p className="mt-1 text-xs text-gray-700">
                                    {details.health_issues}
                                </p>
                            </div>
                        </>
                    )}

                    <div className="pt-2 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                            Fechar
                        </button>
                    </div>
                </div>
            </div>

            <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
        </div>
    );
}

export default CardAnimalRaca;
