
import React from "react";
import styles from "./Homepage.module.css";

function getExperiencePeriod(experience) {
    const start = experience.start_date
        ? experience.start_date.slice(0, 4)
        : "";

    const end = experience.is_current
        ? "Atualmente"
        : experience.end_date
            ? experience.end_date.slice(0, 4)
            : "";

    return [start, end].filter(Boolean).join(" — ");
}

export default function ExperiencesTimeline({ experiences }) {
    if (!experiences?.length) {
        return (
            <p className={styles.stateMessage}>
                O percurso será apresentado aqui.
            </p>
        );
    }

    return (
        <div className={styles.experienceTimeline}>
            {experiences.map((experience, index) => (
                <article
                    key={experience.id}
                    className={styles.experienceTimelineItem}
                >
                    <div className={styles.experienceTimelineMarker}>
            <span className={styles.experienceTimelineIndex}>
              {String(index + 1).padStart(2, "0")}
            </span>
                        <span
                            className={styles.experienceTimelineLine}
                            aria-hidden="true"
                        />
                    </div>

                    <div className={styles.experienceTimelineContent}>
                        <div className={styles.experienceTimelineImage}>
                            {experience.image_url ? (
                                <img
                                    src={experience.image_url}
                                    alt={`Imagem de ${experience.title}`}
                                    loading="lazy"
                                />
                            ) : (
                                <div className={styles.experienceTimelineImageFallback}>
                                    {String(experience.title || "").charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>

                        <div className={styles.experienceTimelineDetails}>
                            <div className={styles.experienceTimelineTopline}>
                <span className={styles.experienceType}>
                  {experience.type}
                </span>

                                <span className={styles.experiencePeriod}>
                  {getExperiencePeriod(experience)}
                </span>
                            </div>

                            <h3 className={styles.experienceTitle}>
                                {experience.title}
                            </h3>

                            {experience.organization && (
                                <p className={styles.experienceOrganization}>
                                    {experience.organization}
                                </p>
                            )}

                            {experience.description && (
                                <p className={styles.experienceDescription}>
                                    {experience.description}
                                </p>
                            )}

                            {experience.location && (
                                <p className={styles.experienceLocation}>
                                    {experience.location}
                                </p>
                            )}
                        </div>
                    </div>
                </article>
            ))}
        </div>
    );
}
