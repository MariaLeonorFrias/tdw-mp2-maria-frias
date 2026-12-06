
import React, { useEffect, useState } from "react";

import { getPublishedExperiences } from "../supabase/services/experiencesService";
import styles from "./Experiencias.module.css";

function formatDate(date) {
  if (!date) return "";

  const [year, month] = date.split("-");
  const dateObject = new Date(Number(year), Number(month) - 1);

  return dateObject.toLocaleDateString("pt-PT", {
    month: "long",
    year: "numeric",
  });
}

function getExperiencePeriod(experience) {
  const start = formatDate(experience.start_date);
  const end = experience.is_current
      ? "Presente"
      : formatDate(experience.end_date);

  if (start && end) return `${start} — ${end}`;

  return start || end || "Data não definida";
}

function ExperienceCard({ experience }) {
  return (
      <article className={styles.experienceCard}>
        {/* DATAS */}
        <div className={styles.experienceDate}>
          <p>{getExperiencePeriod(experience)}</p>
        </div>

        {/* CONTEÚDO */}
        <div className={styles.experienceContent}>
          {/* MARCADOR DA TIMELINE */}
          <span className={styles.timelineMarker} aria-hidden="true" />

          <h3 className={styles.experienceTitle}>
            {experience.title}
          </h3>

          {experience.organization && (
              <p className={styles.experienceOrganization}>
                {experience.organization}
              </p>
          )}

          {experience.location && (
              <p className={styles.experienceLocation}>
                {experience.location}
              </p>
          )}

          {experience.description && (
              <p className={styles.experienceDescription}>
                {experience.description}
              </p>
          )}

          {experience.is_current && (
              <span className={styles.currentLabel}>
            Atualmente
          </span>
          )}
        </div>
      </article>
  );
}

function ExperienceGroup({ title, description, experiences }) {
  if (experiences.length === 0) return null;

  return (
      <section className={styles.experienceGroup}>
        <div className={styles.groupHeading}>
          <p className={styles.eyebrow}>{description}</p>

          <h2 className={styles.groupTitle}>
            {title}
            <span className={styles.titlePeriod}>.</span>
          </h2>
        </div>

        <div className={styles.timeline}>
          {experiences.map((experience) => (
              <ExperienceCard
                  key={experience.id}
                  experience={experience}
              />
          ))}
        </div>
      </section>
  );
}

function Experiencias() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadExperiences() {
      try {
        setLoading(true);
        setError("");

        // Carregar todas as experiências publicadas,
        // e não apenas as utilizadas como pré-visualização na Homepage.
        const data = await getPublishedExperiences(100);

        if (isMounted) {
          setExperiences(data);
        }
      } catch (err) {
        console.error("Erro ao carregar experiências:", err);

        if (isMounted) {
          setError(
              "Não foi possível carregar as experiências. Tenta novamente mais tarde."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadExperiences();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const professionalExperiences = experiences.filter(
      (experience) => experience.type === "PROFISSIONAL"
  );

  const academicExperiences = experiences.filter(
      (experience) => experience.type === "ACADEMICA"
  );

  return (
      <main className={styles.homepage}>
        {/* CABEÇALHO */}
        <section className={styles.headerSection}>
          <div className={styles.container}>
            <p className={styles.eyebrow}>Percurso</p>

            <div className={styles.headerContent}>
              <h1 className={styles.pageTitle}>
                Experiências que contribuem para o meu percurso
                <span className={styles.titlePeriod}>.</span>
              </h1>

              <p className={styles.headerDescription}>
                Um percurso em constante construção, marcado pela
                aprendizagem, exploração de diferentes áreas e
                desenvolvimento de novas competências.
              </p>
            </div>

            <div className={styles.headerDivider} />
          </div>
        </section>

        {/* CONTEÚDO */}
        <section className={styles.experiencesSection}>
          <div className={styles.container}>
            {/* CARREGAMENTO */}
            {loading && (
                <div className={styles.loadingState}>
                  <div className={styles.loadingHeading} />

                  {[1, 2, 3].map((item) => (
                      <div key={item} className={styles.skeletonCard}>
                        <div className={styles.skeletonDate} />

                        <div className={styles.skeletonContent}>
                          <div className={styles.skeletonTitle} />
                          <div className={styles.skeletonOrganization} />
                          <div className={styles.skeletonDescription} />
                        </div>
                      </div>
                  ))}
                </div>
            )}

            {/* ERRO */}
            {!loading && error && (
                <div className={styles.stateMessage}>
                  <h2 className={styles.stateTitle}>
                    Não foi possível carregar o percurso.
                  </h2>

                  <p className={styles.stateDescription}>
                    {error}
                  </p>

                  <button
                      type="button"
                      onClick={() => setRetryCount((count) => count + 1)}
                      className={styles.retryButton}
                  >
                    Tentar novamente
                    <span aria-hidden="true">↗</span>
                  </button>
                </div>
            )}

            {/* SEM EXPERIÊNCIAS */}
            {!loading && !error && experiences.length === 0 && (
                <div className={styles.stateMessage}>
                  <h2 className={styles.stateTitle}>
                    Ainda não existem experiências disponíveis.
                  </h2>

                  <p className={styles.stateDescription}>
                    O meu percurso será apresentado aqui assim que as
                    experiências forem publicadas.
                  </p>
                </div>
            )}

            {/* EXPERIÊNCIAS */}
            {!loading && !error && experiences.length > 0 && (
                <div className={styles.experienceGroups}>
                  <ExperienceGroup
                      title="Experiência profissional"
                      description="O meu percurso no contexto profissional"
                      experiences={professionalExperiences}
                  />

                  <ExperienceGroup
                      title="Formação académica"
                      description="Aprendizagem e desenvolvimento"
                      experiences={academicExperiences}
                  />
                </div>
            )}
          </div>
        </section>
      </main>
  );
}

export default Experiencias;
