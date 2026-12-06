
import React from "react";
import { Link } from "react-router-dom";
import styles from "./Homepage.module.css";

function FeaturedProjectsCarousel({
                                      projects = [],
                                      loading = false,
                                      error = null,
                                  }) {
    const shouldAnimate = projects.length >= 2;

    const renderProjectCards = (isDuplicate = false) =>
        projects.map((project, index) => (
            <article
                key={`${isDuplicate ? "duplicate-" : ""}${project.id}`}
                className={`${styles.projectCard} ${
                    index === 0 ? styles.projectLead : ""
                }`}
            >
                <Link
                    to={`/portfolio/${project.slug || project.id}`}
                    className={styles.projectLink}
                    tabIndex={isDuplicate ? -1 : undefined}
                >
                    <div className={styles.projectImageFrame}>
                        {project.cover_image_url ? (
                            <img
                                src={project.cover_image_url}
                                alt={`Capa do projeto ${project.title}`}
                                loading="lazy"
                                className={styles.projectImage}
                            />
                        ) : (
                            <div className={styles.projectImageFallback}>
                                <span>{project.title?.charAt(0)}</span>
                            </div>
                        )}

                        <span className={styles.projectNumber}>
              {String(index + 1).padStart(2, "0")}
            </span>

                        <span className={styles.projectArrow} aria-hidden="true">
              ↗
            </span>
                    </div>

                    <div className={styles.projectMeta}>
                        <div>
                            {project.category && (
                                <span className={styles.projectCategory}>
                  {project.category}
                </span>
                            )}

                            <h3 className={styles.projectTitle}>{project.title}</h3>

                            {project.short_description && (
                                <p className={styles.projectDescription}>
                                    {project.short_description}
                                </p>
                            )}
                        </div>

                        {project.year && (
                            <span className={styles.projectYear}>{project.year}</span>
                        )}
                    </div>
                </Link>
            </article>
        ));

    if (loading) {
        return (
            <div
                className={styles.projectGrid}
                aria-label="A carregar projetos"
                aria-busy="true"
            >
                {[1, 2, 3].map((item) => (
                    <div key={item} className={styles.projectSkeleton} />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <p className={styles.stateMessage} role="status">
                Não foi possível carregar os projetos neste momento.
            </p>
        );
    }

    if (projects.length === 0) {
        return (
            <p className={styles.stateMessage}>
                Os projetos selecionados serão apresentados aqui.
            </p>
        );
    }


    return (

        <div
            className={`${styles.projectMarquee} ${
                !shouldAnimate ? styles.projectMarqueeStatic : ""
            }`}
            role="region"
            aria-label="Projetos selecionados"
        >

            <div
                className={`${styles.projectTrack} ${
                    !shouldAnimate ? styles.projectTrackStatic : ""
                }`}
            >
                <div className={styles.projectSequence}>
                    <div className={styles.projectSet}>
                        {renderProjectCards()}
                    </div>
                </div>

                {shouldAnimate && (
                    <div
                        className={`${styles.projectSequence} ${styles.projectSequenceDuplicate}`}
                        aria-hidden="true"
                        inert
                    >
                        <div className={styles.projectSet}>
                            {renderProjectCards(true)}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default FeaturedProjectsCarousel;
