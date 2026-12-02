
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPublishedProjects } from "../supabase/services/projectsService";

function Projetos() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let isMounted = true;

        async function loadProjects() {
            try {
                setLoading(true);
                setError("");

                const data = await getPublishedProjects();

                if (isMounted) {
                    setProjects(data);
                }
            } catch (err) {
                console.error("Erro ao carregar projetos:", err);

                if (isMounted) {
                    setError(
                        "Não foi possível carregar os projetos. Tenta novamente mais tarde."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadProjects();

        return () => {
            isMounted = false;
        };
    }, [retryCount]);

    return (
        <div className="min-h-screen bg-white">

            {/* Cabeçalho */}
            <section className="px-6 pb-16 pt-20 md:px-12 lg:px-20">
                <div className="mx-auto max-w-7xl">

                    <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-[#879EB6]">
                        Portefólio
                    </p>

                    <div className="max-w-3xl">
                        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-gray-900 md:text-6xl">
                            Projetos que transformam ideias em experiências.
                        </h1>

                        <p className="mt-6 max-w-2xl text-base leading-7 text-gray-500 md:text-lg">
                            Uma seleção de projetos desenvolvidos nas áreas
                            do design, comunicação e tecnologia, onde exploro
                            diferentes formas de resolver problemas e criar
                            experiências digitais.
                        </p>
                    </div>

                    <div className="mt-12 border-b border-gray-200" />

                </div>
            </section>

            {/* Lista de projetos */}
            <section className="px-6 pb-24 md:px-12 lg:px-20">
                <div className="mx-auto max-w-7xl">

                    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm text-gray-400">
                                O meu trabalho
                            </p>

                            <h2 className="mt-2 text-2xl font-semibold text-gray-900">
                                Projetos selecionados
                            </h2>
                        </div>

                        {!loading && (
                            <p className="text-sm text-gray-400">
                                {projects.length}{" "}
                                {projects.length === 1 ? "projeto" : "projetos"}
                            </p>
                        )}
                    </div>

                    {/* Carregamento */}
                    {loading && (
                        <div className="grid gap-8 md:grid-cols-2">
                            {[1, 2, 3, 4].map((item) => (
                                <div key={item} className="animate-pulse">
                                    <div className="aspect-[16/10] rounded-xl bg-gray-100" />
                                    <div className="mt-5 h-4 w-1/3 rounded bg-gray-100" />
                                    <div className="mt-3 h-6 w-2/3 rounded bg-gray-100" />
                                    <div className="mt-3 h-4 w-full rounded bg-gray-100" />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Erro */}
                    {!loading && error && (
                        <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
                            <p className="text-sm text-red-700">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() => setRetryCount(count => count + 1)}
                                className="mt-4 text-sm font-medium text-red-800 underline"
                            >
                                Tentar novamente
                            </button>
                        </div>
                    )}

                    {/* Sem projetos publicados */}
                    {!loading && !error && projects.length === 0 && (
                        <div className="rounded-xl border border-dashed border-gray-300 px-6 py-20 text-center">
                            <h3 className="text-xl font-medium text-gray-800">
                                Ainda não existem projetos disponíveis.
                            </h3>

                            <p className="mt-3 text-sm text-gray-500">
                                Os projetos serão apresentados aqui assim
                                que forem publicados.
                            </p>
                        </div>
                    )}

                    {/* Grelha de projetos */}
                    {!loading && !error && projects.length > 0 && (
                        <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">

                            {projects.map((project) => (
                                <Link
                                    key={project.id}
                                    to={`/portfolio/${project.slug}`}
                                    className="group block"
                                >

                                    {/* Imagem */}
                                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-gray-100">

                                        {project.cover_image_url ? (
                                            <img
                                                src={project.cover_image_url}
                                                alt={`Imagem de capa do projeto ${project.title}`}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center">
                                                <span className="text-sm text-gray-400">
                                                    Imagem não disponível
                                                </span>
                                            </div>
                                        )}

                                        {project.featured && (
                                            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-gray-800 backdrop-blur-sm">
                                                Projeto em destaque
                                            </span>
                                        )}
                                    </div>

                                    {/* Informação */}
                                    <div className="mt-5">

                                        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
                                            {project.category && (
                                                <span className="font-medium text-[#879EB6]">
                                                    {project.category}
                                                </span>
                                            )}

                                            {project.category && project.year && (
                                                <span>·</span>
                                            )}

                                            {project.year && (
                                                <span>{project.year}</span>
                                            )}
                                        </div>

                                        <div className="mt-2 flex items-center justify-between gap-4">
                                            <h3 className="text-xl font-semibold text-gray-900 transition-colors group-hover:text-[#879EB6] md:text-2xl">
                                                {project.title}
                                            </h3>

                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gray-200 text-gray-500 transition-all duration-300 group-hover:border-[#879EB6] group-hover:bg-[#879EB6] group-hover:text-white">
                                                ↗
                                            </span>
                                        </div>

                                        {project.short_description && (
                                            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
                                                {project.short_description}
                                            </p>
                                        )}

                                        {Array.isArray(project.technologies) &&
                                            project.technologies.length > 0 && (
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {project.technologies.map(
                                                        (technology, index) => (
                                                            <span
                                                                key={`${technology}-${index}`}
                                                                className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-500"
                                                            >
                                                                {technology}
                                                            </span>
                                                        )
                                                    )}
                                                </div>
                                            )}

                                    </div>
                                </Link>
                            ))}

                        </div>
                    )}

                </div>
            </section>

        </div>
    );
}

export default Projetos;
