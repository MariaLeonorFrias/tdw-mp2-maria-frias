
import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { getPublishedProjects } from "../supabase/services/projectsService";
import styles from "./Projetos.module.css";

function Projetos() {
  const {
    data: projects = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["projects", "published"],
    queryFn: getPublishedProjects,
  });

  return (
      <main className={styles.homepage}>
        {/* CABEÇALHO */}
        <section className={styles.headerSection}>
          <div className={styles.container}>
            <p className={styles.eyebrow}>Portefólio</p>

            <div className={styles.headerContent}>
              <h1 className={styles.pageTitle}>
                Projetos que transformam ideias em experiências
                <span className={styles.titlePeriod}>.</span>
              </h1>

              <p className={styles.headerDescription}>
                Uma seleção de projetos desenvolvidos nas áreas do design,
                comunicação e tecnologia, onde exploro diferentes formas de
                resolver problemas e criar experiências digitais.
              </p>
            </div>

            <div className={styles.headerDivider} />
          </div>
        </section>

        {/* LISTAGEM DE PROJETOS */}
        <section className={styles.projectsSection}>
          <div className={styles.container}>
            {/* TÍTULO DA SECÇÃO */}
            <div className={styles.sectionHeading}>
              <div>
                <p className={styles.eyebrow}>O meu trabalho</p>

                <h2 className={styles.sectionTitle}>
                  Projetos selecionados
                  <span className={styles.titlePeriod}>.</span>
                </h2>
              </div>

              {!isLoading && !isError && (
                  <p className={styles.projectCount}>
                    {projects.length}{" "}
                    {projects.length === 1 ? "projeto" : "projetos"}
                  </p>
              )}
            </div>

            {/* CARREGAMENTO */}
            {isLoading && (
                <div className={styles.projectsGrid}>
                  {[1, 2, 3, 4, 5, 6].map((item) => (
                      <div key={item} className={styles.skeletonCard}>
                        <div className={styles.skeletonImage} />

                        <div className={styles.skeletonCategory} />

                        <div className={styles.skeletonTitle} />
                      </div>
                  ))}
                </div>
            )}

            {/* ERRO */}
            {!isLoading && isError && (
                <div className={styles.stateMessage}>
                  <p className={styles.stateTitle}>
                    Não foi possível carregar os projetos.
                  </p>

                  <p className={styles.stateDescription}>
                    Ocorreu um problema ao obter os projetos. Tenta novamente.
                  </p>

                  <button
                      type="button"
                      onClick={() => refetch()}
                      className={styles.retryButton}
                  >
                    Tentar novamente
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
            )}

            {/* SEM PROJETOS */}
            {!isLoading && !isError && projects.length === 0 && (
                <div className={styles.stateMessage}>
                  <p className={styles.stateTitle}>
                    Ainda não existem projetos disponíveis.
                  </p>

                  <p className={styles.stateDescription}>
                    Os projetos serão apresentados aqui assim que forem publicados.
                  </p>
                </div>
            )}

            {/* GRELHA DE PROJETOS */}
            {!isLoading && !isError && projects.length > 0 && (
                <div className={styles.projectsGrid}>
                  {projects.map((project, index) => (
                      <Link
                          key={project.id}
                          to={`/portfolio/${project.slug}`}
                          className={styles.projectCard}
                          aria-label={`Ver projeto ${project.title}`}
                      >
                        {/* IMAGEM */}
                        <div className={styles.projectImageWrapper}>
                          {project.cover_image_url ? (
                              <img
                                  src={project.cover_image_url}
                                  alt={`Imagem de capa do projeto ${project.title}`}
                                  loading="lazy"
                                  className={styles.projectImage}
                              />
                          ) : (
                              <div className={styles.imageFallback}>
                                <span>Imagem não disponível</span>
                              </div>
                          )}

                          {/* PROJETO EM DESTAQUE */}
                          {project.featured && (
                              <span className={styles.featuredLabel}>
                        Em destaque
                      </span>
                          )}

                          {/* INDICADOR DE NAVEGAÇÃO */}
                          <span
                              className={styles.projectArrow}
                              aria-hidden="true"
                          >
                      ↗
                    </span>
                        </div>

                        {/* INFORMAÇÃO DO PROJETO */}
                        <div className={styles.projectInfo}>
                          <div className={styles.projectMeta}>
                            {project.category && (
                                <span className={styles.projectCategory}>
                          {project.category}
                        </span>
                            )}

                            {project.category && project.year && (
                                <span className={styles.metaSeparator}>·</span>
                            )}

                            {project.year && (
                                <span className={styles.projectYear}>
                          {project.year}
                        </span>
                            )}
                          </div>

                          <h3 className={styles.projectTitle}>
                            {project.title}
                          </h3>
                        </div>
                      </Link>
                  ))}
                </div>
            )}
          </div>
        </section>
      </main>
  );
}

export default Projetos;
