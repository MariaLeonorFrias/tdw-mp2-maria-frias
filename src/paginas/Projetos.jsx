
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPublishedProjects } from "../supabase/services/projectsService";

function Projetos() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // --------------------------------------------------
  // RECOLHA DE DADOS - MANTER A LÓGICA EXISTENTE
  // --------------------------------------------------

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

  // --------------------------------------------------
  // INTERFACE
  // --------------------------------------------------

  return (
      <div className="min-h-screen bg-white">

        {/* CABEÇALHO */}
        <section className="px-6 pb-12 pt-16 md:px-12 md:pt-20 lg:px-16">
          <div className="mx-auto max-w-[1600px]">

            <p className="mb-5 text-xs font-medium uppercase tracking-[0.25em] text-[#879EB6]">
              Portefólio
            </p>

            <div className="max-w-3xl">

              <h1 className="text-4xl font-semibold leading-tight tracking-tight text-gray-900 md:text-6xl">
                Projetos que transformam ideias em experiências.
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-7 text-gray-500 md:text-lg">
                Uma seleção de projetos desenvolvidos nas áreas do design,
                comunicação e tecnologia, onde exploro diferentes formas de
                resolver problemas e criar experiências digitais.
              </p>

            </div>

            <div className="mt-12 border-b border-gray-200" />

          </div>
        </section>

        {/* LISTAGEM DE PROJETOS */}
        <section className="px-6 pb-24 md:px-12 lg:px-16">
          <div className="mx-auto max-w-[1600px]">

            {/* TÍTULO DA SECÇÃO */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

              <div>
                <p className="text-sm text-gray-400">
                  O meu trabalho
                </p>

                <h2 className="mt-1 text-xl font-semibold text-gray-900 md:text-2xl">
                  Projetos selecionados
                </h2>
              </div>

              {!loading && !error && (
                  <p className="text-xs text-gray-400">
                    {projects.length}{" "}
                    {projects.length === 1 ? "projeto" : "projetos"}
                  </p>
              )}

            </div>

            {/* CARREGAMENTO */}
            {loading && (
                <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                  {[1, 2, 3, 4].map((item) => (
                      <div key={item} className="animate-pulse">

                        <div className="aspect-square bg-gray-100" />

                        <div className="mt-4 h-3 w-1/3 rounded bg-gray-100" />

                        <div className="mt-2 h-5 w-2/3 rounded bg-gray-100" />

                      </div>
                  ))}

                </div>
            )}

            {/* ERRO */}
            {!loading && error && (
                <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">

                  <p className="text-sm text-red-700">
                    {error}
                  </p>

                  <button
                      type="button"
                      onClick={() => setRetryCount((count) => count + 1)}
                      className="mt-4 text-sm font-medium text-red-800 underline"
                  >
                    Tentar novamente
                  </button>

                </div>
            )}

            {/* SEM PROJETOS */}
            {!loading && !error && projects.length === 0 && (
                <div className="rounded-xl border border-dashed border-gray-300 px-6 py-20 text-center">

                  <h3 className="text-xl font-medium text-gray-800">
                    Ainda não existem projetos disponíveis.
                  </h3>

                  <p className="mt-3 text-sm text-gray-500">
                    Os projetos serão apresentados aqui assim que forem publicados.
                  </p>

                </div>
            )}

            {/* GRELHA DE PROJETOS */}
            {!loading && !error && projects.length > 0 && (

                <div className="grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                  {projects.map((project) => (

                      <Link
                          key={project.id}
                          to={`/portfolio/${project.slug}`}
                          className="group block"
                      >

                        {/* IMAGEM DO PROJETO */}
                        <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100">

                          {project.cover_image_url ? (

                              <img
                                  src={project.cover_image_url}
                                  alt={`Imagem de capa do projeto ${project.title}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                              />

                          ) : (

                              <div className="flex h-full w-full items-center justify-center">
                        <span className="text-sm text-gray-400">
                          Imagem não disponível
                        </span>
                              </div>

                          )}

                          {/* PROJETO EM DESTAQUE */}
                          {project.featured && (
                              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-medium text-gray-800 backdrop-blur-sm">
                        Projeto em destaque
                      </span>
                          )}

                          {/* INDICADOR DE NAVEGAÇÃO */}
                          <span className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-gray-900 opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      ↗
                    </span>

                        </div>

                        {/* INFORMAÇÃO DO PROJETO */}
                        <div className="mt-4">

                          <div className="flex items-center gap-2 text-xs text-gray-400">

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

                          <h3 className="mt-1.5 text-base font-semibold leading-snug text-gray-900 transition-colors duration-300 group-hover:text-[#879EB6] md:text-lg">
                            {project.title}
                          </h3>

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
