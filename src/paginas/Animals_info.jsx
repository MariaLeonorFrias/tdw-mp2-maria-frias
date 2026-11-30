
import React, { useEffect, useState, useRef } from "react";
import { videoSearch } from "../youtube/youtube";

import { getSpeciesBreeds } from "../supabase/animais.js";
import CardAnimalRaca from "./components/Card_Animal_Raca";
import { getAssetUrl } from "../supabase/storage";

function AnimalInfo() {
    const [searchTerm, setSearchTerm] = useState("");
    const [videos, setVideos] = useState([]);
    const [loadingVideos, setLoadingVideos] = useState(false);
    const [breeds, setBreeds] = useState([]);
    const [loadingBreeds, setLoadingBreeds] = useState(true);
    const [selectedBreed, setSelectedBreed] = useState(null);
    const [showBreedOverlay, setShowBreedOverlay] = useState(false);
    const carouselRef = useRef(null);

    // fetch para vídeos (YouTube)
    const fetchVideos = async (query) => {
        if (!query) return;
        setLoadingVideos(true);
        try {
            const resultados = await videoSearch(query);
            setVideos(resultados || []);
        } catch (e) {
            console.error(e);
            setVideos([]);
        } finally {
            setLoadingVideos(false);
        }
    };

    // Carrossel drag functionality
    useEffect(() => {
        const slider = carouselRef.current;
        if (!slider) return;

        let isDown = false;
        let lastX = 0;
        let velocity = 0;
        let frame;

        const step = () => {
            if (Math.abs(velocity) < 0.1) return;
            slider.scrollLeft += velocity;
            velocity *= 0.95;
            frame = requestAnimationFrame(step);
        };

        const mouseDown = (e) => {
            isDown = true;
            slider.classList.add("dragging");
            lastX = e.pageX;
            velocity = 0;
            cancelAnimationFrame(frame);
        };

        const mouseUp = () => {
            if (!isDown) return;
            isDown = false;
            slider.classList.remove("dragging");
            requestAnimationFrame(step);
        };

        const mouseLeave = () => {
            if (!isDown) return;
            isDown = false;
            slider.classList.remove("dragging");
            requestAnimationFrame(step);
        };

        const mouseMove = (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX;
            const delta = x - lastX;
            lastX = x;
            slider.scrollLeft -= delta;
            velocity = delta * 2;
        };

        slider.addEventListener("mousedown", mouseDown);
        slider.addEventListener("mouseup", mouseUp);
        slider.addEventListener("mouseleave", mouseLeave);
        slider.addEventListener("mousemove", mouseMove);

        return () => {
            slider.removeEventListener("mousedown", mouseDown);
            slider.removeEventListener("mouseup", mouseUp);
            slider.removeEventListener("mouseleave", mouseLeave);
            slider.removeEventListener("mousemove", mouseMove);
            cancelAnimationFrame(frame);
        };
    }, []);

    // Vídeos default na montagem
    useEffect(() => {
        const defaultQuery = "facts about dog and cat breeds for owners";
        fetchVideos(defaultQuery);
    }, []);

    useEffect(() => {
        const loadBreeds = async () => {
            setLoadingBreeds(true);
            const data = await getSpeciesBreeds(); // lê species_breeds

            const mapped = data.map((row) => ({
                id: row.id,
                name: row.breed_name,
                tag: row.species === "Pequeno mamífero" ? "Pequeno mamífero" : row.species,
                imageUrl: row.image_path
                    ? getAssetUrl(row.image_path)
                    : getAssetUrl("app/default_card.png"),
                shortDescription: row.short_description,
            }));

            setBreeds(mapped);
            setLoadingBreeds(false);
        };

        loadBreeds();
    }, []);

    // Pesquisa do utilizador
    const handleSearchClick = () => {
        const term = searchTerm.trim();
        if (!term) return;
        fetchVideos(`${term} breed information for owners`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50">
            {/* HEADER */}
            <section className="bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 text-white py-16">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                            <i className="fas fa-paw text-4xl" />
                        </div>
                        <div>
                            <h1 className="text-4xl tracking-tight font-bold">
                                Explorar Mundo Animal
                            </h1>
                            <p className="text-emerald-100 text-lg mt-2">
                                Descobre raças de animais de companhia e vê vídeos educativos
                                para conheceres melhor o teu animal.
                            </p>
                        </div>
                    </div>

                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20">
                        <p className="text-lg leading-relaxed">
                            Introduz o nome de um animal ou raça para ver vídeos relacionados.
                            Ou explora primeiro as raças em destaque abaixo.
                        </p>
                    </div>
                </div>
            </section>

            {/* CONTEÚDO PRINCIPAL */}
            <main className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 mb-10 space-y-10">
                {/* BARRA DE PESQUISA */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col lg:flex-row gap-4 lg:items-center">
                    <div className="relative flex-1">
                        <i className="fas fa-search absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Pesquisar animal ou raça (ex: Labrador, Siamês, Golden)..."
                            className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500"
                        />
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                        <button
                            onClick={handleSearchClick}
                            className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-bold hover:shadow-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center gap-2"
                        >
                            <i className="fas fa-search" />
                            Pesquisar
                        </button>
                        <button
                            onClick={() => {
                                setSearchTerm("");
                                fetchVideos("facts about dog and cat breeds for owners");
                            }}
                            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all"
                        >
                            Limpar
                        </button>
                        <button
                            onClick={() => {
                                const random = [
                                    "Labrador Retriever",
                                    "Golden Retriever",
                                    "German Shepherd",
                                    "French Bulldog",
                                    "Siamese cat",
                                    "Persian cat",
                                    "Maine Coon",
                                    "pet rabbit",
                                ][Math.floor(Math.random() * 8)];
                                setSearchTerm(random);
                            }}
                            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-bold hover:shadow-lg hover:from-blue-400 hover:to-red-500 transition-all flex items-center gap-2"
                        >
                            <i className="fas fa-dice" />
                            Aleatório
                        </button>
                    </div>
                </div>

                {/* CARDS ESTÁTICOS - CARROSSEL */}
                <section className="space-y-4 pt-4 pb-6">
                    <div className="flex items-center justify-between px-1">
                        <h2 className="text-xl font-semibold text-gray-900">Destaques</h2>
                    </div>

                    <div className="recommendations-toggle text-center mb-4">
                        {loadingBreeds && (
                            <p className="text-xs text-gray-500">
                                A carregar raças a partir da base de dados...
                            </p>
                        )}
                    </div>

                    <div className="recommendations-panel open">
                        <div className="recommendations-scroll">
                            {/* Setas */}
                            <button
                                className="recommendation-nav-arrow left"
                                onClick={() => {
                                    const container = carouselRef.current;
                                    if (container)
                                        container.scrollBy({ left: -300, behavior: "smooth" });
                                }}
                            >
                                <svg
                                    width="24"
                                    height="24"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M15 19l-7-7 7-7"
                                    />
                                </svg>
                            </button>

                            {/* Carrossel */}
                            <div
                                className="recommendations-carousel slot-machine"
                                ref={carouselRef}
                            >
                                {breeds.map((breed) => (
                                    <article
                                        key={breed.id}
                                        className="recommendation-card snap-start"
                                    >
                                        <div className="bg-white rounded-2xl border border-gray-100 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 overflow-hidden">
                                            {/* Imagem */}
                                            <div className="relative h-40 overflow-hidden bg-gradient-to-br from-emerald-50 to-green-50">
                                                <img
                                                    src={breed.imageUrl}
                                                    alt={breed.name}
                                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                    onError={(e) => {
                                                        e.target.src = getAssetUrl("app/default_card.png");
                                                    }}
                                                />
                                                <div className="absolute top-3 left-3">
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                            {breed.tag}
                          </span>
                                                </div>
                                            </div>

                                            {/* Conteúdo */}
                                            <div className="p-5">
                                                <h3 className="font-bold text-lg text-gray-900 mb-1">
                                                    {breed.name}
                                                </h3>
                                                <p className="text-xs text-gray-500 mb-1">
                                                    Espécie: {breed.tag}
                                                </p>

                                                {breed.shortDescription && (
                                                    <p className="text-xs text-gray-600 mb-3 line-clamp-3">
                                                        {breed.shortDescription}
                                                    </p>
                                                )}

                                                <div className="space-y-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedBreed(breed);
                                                            setShowBreedOverlay(true);
                                                        }}
                                                        className="w-full py-2 px-4 text-sm font-semibold rounded-xl border border-emerald-200 text-emerald-700 bg-white hover:bg-emerald-50 transition-all"
                                                    >
                                                        Ver mais...
                                                    </button>

                                                    <button
                                                        onClick={() => {
                                                            setSearchTerm(breed.name);
                                                            fetchVideos(
                                                                `${breed.name} breed information for owners`
                                                            );
                                                        }}
                                                        className="w-full py-2 px-4 bg-gradient-to-r from-emerald-500 to-green-600 text-white text-sm font-semibold rounded-xl hover:from-emerald-600 hover:to-green-700 transition-all shadow-sm hover:shadow-md"
                                                    >
                                                        Ver vídeos
                                                    </button>


                                                    <button
                                                        onClick={() => {
                                                            // Navega para chatvet passando a raça como parâmetro
                                                            window.location.href = `/chatvet?raca=${encodeURIComponent(breed.name)}`;
                                                        }}
                                                        className="w-full block text-center py-2 px-4 text-sm font-semibold text-emerald-700 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-all border border-emerald-200 hover:shadow-sm"
                                                    >
                                                        Perguntar ao ChatVET
                                                    </button>

                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}

                                {!loadingBreeds && breeds.length === 0 && (
                                    <p className="text-xs text-gray-500 px-4">
                                        Não foram encontradas raças na tabela species_breeds.
                                    </p>
                                )}
                            </div>

                            {/* Seta direita */}
                            <button
                                className="recommendation-nav-arrow right"
                                onClick={() => {
                                    const container = carouselRef.current;
                                    if (container)
                                        container.scrollBy({ left: 300, behavior: "smooth" });
                                }}
                            >
                                <svg
                                    width="24"
                                    height="24"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M9 5l7 7-7 7"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </section>


            </main> {/* fecha o main estreito */}
            {/* BLOCO 2: VÍDEOS */}
            <section className="w-full bg-gradient-to-br from-black via-slate-900 to-zinc-900 border-t border-zinc-800/60 py-10">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">

                        <span>Vídeos relacionados</span>
                    </h2>

                    {loadingVideos && (
                        <p className="text-sm text-gray-400 mb-2">A carregar vídeos...</p>
                    )}

                    {!loadingVideos && videos.length === 0 && (
                        <p className="text-gray-400">
                            Serão mostrados aqui vídeos do YouTube relacionados com a raça ou
                            animal pesquisado.
                        </p>
                    )}

                    {/* GRID sem scroll interno, 3x2 cards */}
                    <div className="mt-4">
                        <div className="grid gap-4 justify-items-center grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                            {videos.slice(0, 6).map((video) => (
                                <a
                                    key={video.etag}
                                    href={`https://www.youtube.com/watch?v=${video.id.videoId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full max-w-sm group relative bg-zinc-900/70 border border-zinc-800/80 rounded-2xl overflow-hidden hover:border-emerald-500/70 hover:bg-zinc-900/90 transition-all duration-300 flex flex-col shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
                                >
                                    <div className="relative">
                                        <img
                                            src={video.snippet.thumbnails.medium.url}
                                            alt={video.snippet.title}
                                            className="w-full h-40 object-cover transform group-hover:scale-110 transition-transform duration-500"
                                        />
                                        {/* overlay escuro + ícone play */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                            <div className="flex items-center gap-2 bg-white/95 text-emerald-700 px-3 py-1.5 rounded-full text-xs font-semibold shadow">
                                                <i className="fas fa-play" />
                                                Ver no YouTube
                                            </div>
                                        </div>
                                        {/* badge canto superior esquerdo */}
                                        <div className="absolute top-2 left-2 px-2 py-1 rounded-full bg-black/70 text-[10px] uppercase tracking-widest text-emerald-300 font-semibold">
                                            Vídeo
                                        </div>
                                    </div>

                                    <div className="p-4 flex-1 flex flex-col">
                                        <p className="font-semibold text-sm text-white line-clamp-2 group-hover:text-emerald-300 transition-colors">
                                            {video.snippet.title}
                                        </p>
                                        <p className="text-[11px] text-zinc-400 mt-1">
                                            {video.snippet.channelTitle}
                                        </p>

                                        <div className="mt-3 flex flex-wrap gap-1">
                                            {searchTerm && (
                                                <span className="text-[10px] px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                    #{searchTerm.replace(/\s+/g, "").toLowerCase()}
                  </span>
                                            )}
                                            <span className="text-[10px] px-2 py-1 rounded-full bg-zinc-800 text-zinc-300">
                  #petcare
                </span>
                                            <span className="text-[10px] px-2 py-1 rounded-full bg-zinc-800 text-zinc-300">
                  #vetinfo
                </span>
                                        </div>
                                    </div>
                                </a>
                            ))}
                        </div>

                        {/* OVERLAY CARD DETALHES RAÇA */}
                        {showBreedOverlay && selectedBreed && (
                            <CardAnimalRaca
                                breedName={selectedBreed.name}
                                species={selectedBreed.tag}
                                imageUrl={selectedBreed.imageUrl}
                                onClose={() => {
                                    setShowBreedOverlay(false);
                                    setSelectedBreed(null);
                                }}
                            />
                        )}

                        {/* Botão opcional para mais vídeos */}
                        {videos.length > 6 && (
                            <div className="mt-6 flex justify-center">
                                <button
                                    onClick={() =>
                                        fetchVideos(
                                            `${searchTerm || "dog and cat breeds"} breed information for owners`
                                        )
                                    }
                                    className="px-5 py-2 rounded-full bg-zinc-800 text-zinc-200 text-sm font-semibold hover:bg-zinc-700 border border-zinc-700"
                                >
                                    Ver mais vídeos
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <style jsx>{`
  .recommendations-toggle {
    text-align: center;
    margin-bottom: 1.5rem;
  }

  .recommendations-panel {
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(20px);
    border-radius: 1.5rem;
    border: 1px solid rgba(15, 118, 110, 0.2);
    box-shadow: 0 20px 40px rgba(15, 118, 110, 0.15);
    overflow: hidden;
    max-height: 700px;
    opacity: 1;
    padding: 1.5rem;
    transform-origin: top;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .recommendations-scroll {
    position: relative;
  }

  .recommendations-carousel {
    display: flex;
    gap: 1.5rem;
    overflow-x: auto;
    scroll-behavior: smooth;
    padding: 1rem 0;
    scrollbar-width: none;
    cursor: grab;
    user-select: none;
  }

  .recommendations-carousel.dragging {
    cursor: grabbing;
    scroll-behavior: auto;
  }

  .recommendations-carousel::-webkit-scrollbar {
    display: none;
  }

  .recommendation-card {
    flex: 0 0 320px;
    transform: translateX(30px);
    opacity: 0;
    transition: all 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28);
  }

  .recommendations-panel .recommendation-card {
    transform: translateX(0);
    opacity: 1;
  }

  .slot-machine {
    animation: slotMachine 0.8s ease-out;
  }

  @keyframes slotMachine {
    0% {
      opacity: 0;
      transform: translateX(-100px);
    }
    50% {
      opacity: 0.5;
    }
    100% {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .recommendation-nav-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
    border: none;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4);
    transition: all 0.3s;
    z-index: 10;
  }

  .recommendation-nav-arrow:hover {
    transform: translateY(-50%) scale(1.1);
    box-shadow: 0 12px 30px rgba(16, 185, 129, 0.6);
  }

  .recommendation-nav-arrow.left {
    left: 0;
  }
  .recommendation-nav-arrow.right {
    right: 0;
  }

  @media (max-width: 640px) {
    .recommendation-card {
      flex: 0 0 280px;
    }
    .recommendations-carousel {
      gap: 1rem;
    }
  }
`}</style>
        </div>
    );
}

export default AnimalInfo;

