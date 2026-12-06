
import { Link } from "react-router-dom";

import { useSobreData } from "../supabase/hooks/useSobre";
import styles from "./Sobre.module.css";

function Sobre() {
  const { profile, socialLinks, errors, loading } = useSobreData();

  // Só apresentar conteúdo dinâmico quando o perfil está publicado
  const isPublished = profile?.status === "PUBLICADO";

  const interests =
      isPublished && Array.isArray(profile?.interests)
          ? profile.interests
          : [];

  // Estado de carregamento
  if (loading) {
    return (
        <main className={styles.homepage}>
          <div className={styles.container}>
            <p className={styles.stateMessage} role="status">
              A carregar informação...
            </p>
          </div>
        </main>
    );
  }

  // Estado de erro
  if (errors.profile) {
    console.error("Erro ao carregar perfil:", errors.profile);

    return (
        <main className={styles.homepage}>
          <div className={styles.container}>
            <p className={styles.stateMessage} role="alert">
              Não foi possível carregar a página Sobre Mim. Tenta novamente mais tarde.
            </p>
          </div>
        </main>
    );
  }

  return (
      <main className={styles.homepage}>
        {/* 01 — APRESENTAÇÃO */}
        <section className={styles.aboutSection}>
          <div className={styles.container}>
            <div className={styles.aboutLayout}>
              {/* Fotografia */}
              <div className={styles.aboutVisual}>
              <span className={styles.aboutIndex}>
                01 / APRESENTAÇÃO
              </span>

                <div className={styles.portraitFrame}>
                  {isPublished && profile?.profile_image_url ? (
                      <img
                          src={profile.profile_image_url}
                          alt={`Fotografia de ${profile.full_name || "apresentação"}`}
                      />
                  ) : (
                      <div className={styles.portraitFallback}>
                        {isPublished && profile?.full_name
                            ? profile.full_name
                                .split(" ")
                                .filter(Boolean)
                                .slice(0, 2)
                                .map((name) => name[0])
                                .join("")
                                .toUpperCase()
                            : "ML"}
                      </div>
                  )}
                </div>

                {isPublished && profile?.location && (
                    <div className={styles.locationTag}>
                      {profile.location}
                    </div>
                )}

                <div className={styles.visualMark} />
              </div>

              {/* Informação pessoal */}
              <div className={styles.aboutCopy}>
              <span className={styles.eyebrow}>
                Portefólio / Apresentação
              </span>

                <h1 className={styles.aboutTitle}>
                  Olá, sou{" "}
                  {isPublished && profile?.full_name
                      ? profile.full_name
                      : "Maria Leonor"}
                  .
                </h1>

                {isPublished && profile?.professional_title && (
                    <p className={styles.professionalTitle}>
                      {profile.professional_title}
                    </p>
                )}

                {isPublished && profile?.biography && (
                    <div className={styles.biography}>
                      {profile.biography}
                    </div>
                )}

                <div className={styles.aboutLinks}>
                  {isPublished && profile?.email && (
                      <a
                          href={`mailto:${profile.email}`}
                          className={styles.darkButton}
                      >
                        Entrar em contacto ↗
                      </a>
                  )}

                  {isPublished && profile?.cv_download_url && (
                      <a
                          href={profile.cv_download_url}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.inlineLink}
                      >
                        Consultar currículo ↗
                      </a>
                  )}
                </div>

                {/* Redes sociais */}
                {isPublished && socialLinks.length > 0 && (
                    <div className={styles.socialLinks}>
                      {socialLinks.map((social) => (
                          <a
                              key={social.id}
                              href={social.url}
                              target="_blank"
                              rel="noreferrer"
                          >
                            {social.platform} ↗
                          </a>
                      ))}
                    </div>
                )}

                {isPublished && errors.socialLinks && (
                    <p className={styles.sectionDescription} role="alert">
                      Não foi possível carregar as ligações para as redes sociais.
                    </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 02 — ABORDAGEM */}
        <section className={styles.projectsSection}>
          <div className={styles.container}>
            <div className={styles.sectionHeading}>
              <div className={styles.sectionHeadingCopy}>
              <span className={styles.eyebrow}>
                02 / Abordagem
              </span>

                <h2 className={styles.sectionTitle}>
                  {isPublished && profile?.approach_title
                      ? profile.approach_title
                      : "A minha abordagem"}
                  <span className={styles.titlePeriod}>.</span>
                </h2>
              </div>
            </div>

            <div>
              {isPublished && profile?.approach_paragraph_1 && (
                  <p className={styles.sectionDescription}>
                    {profile.approach_paragraph_1}
                  </p>
              )}

              {isPublished && profile?.approach_paragraph_2 && (
                  <p className={styles.sectionDescription}>
                    {profile.approach_paragraph_2}
                  </p>
              )}
            </div>
          </div>
        </section>

        {/* 03 — ÁREAS DE INTERESSE */}
        <section className={styles.experiencesSection}>
          <div className={styles.container}>
            <div className={styles.sectionHeading}>
              <div className={styles.sectionHeadingCopy}>
              <span className={styles.eyebrow}>
                03 / Interesses
              </span>

                <h2 className={styles.sectionTitle}>
                  {isPublished && profile?.interests_title
                      ? profile.interests_title
                      : "Os meus interesses"}
                  <span className={styles.titlePeriod}>.</span>
                </h2>

                {isPublished && profile?.interests_description && (
                    <p className={styles.sectionDescription}>
                      {profile.interests_description}
                    </p>
                )}
              </div>
            </div>

            {/* Cards de interesses: apenas quando publicado */}
            {interests.length > 0 && (
                <div className={styles.interestsGrid}>
                  {interests.map((interest, index) => (
                      <article
                          key={interest.id || index}
                          className={styles.interestCard}
                      >
                  <span className={styles.interestNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>

                        {interest.title && (
                            <h3 className={styles.interestTitle}>
                              {interest.title}
                            </h3>
                        )}

                        {interest.description && (
                            <p className={styles.interestDescription}>
                              {interest.description}
                            </p>
                        )}
                      </article>
                  ))}
                </div>
            )}
          </div>
        </section>

        {/* 04 — PERSPETIVA */}
        <section className={styles.perspectiveSection}>
          <div className={styles.perspectiveInner}>
          <span className={styles.perspectiveLabel}>
            04 / Perspetiva
          </span>

            {isPublished && profile?.perspective_quote && (
                <blockquote className={styles.perspectiveQuote}>
                  “{profile.perspective_quote}”
                </blockquote>
            )}

            {isPublished && profile?.perspective_author && (
                <span className={styles.perspectiveAuthor}>
              {profile.perspective_author}
            </span>
            )}
          </div>
        </section>

        {/* 05 — CONTACTO */}
        <section className={styles.contactSection}>
          <div className={styles.container}>
            <div className={styles.contactTopline}>
              <span>05 / Contacto</span>
              <span>Vamos conversar?</span>
            </div>

            <div className={styles.contactLayout}>
              <div>
                <h2 className={styles.contactTitle}>
                  {isPublished && profile?.contact_title
                      ? profile.contact_title
                      : "Vamos conversar?"}
                </h2>

                {isPublished && profile?.contact_description && (
                    <p className={styles.sectionDescription}>
                      {profile.contact_description}
                    </p>
                )}
              </div>

              <div className={styles.contactDetails}>
                {isPublished && profile?.email && (
                    <a
                        href={`mailto:${profile.email}`}
                        className={styles.contactEmail}
                    >
                      {profile.email} ↗
                    </a>
                )}

                {isPublished && socialLinks.length > 0 && (
                    <div className={styles.contactSocials}>
                      {socialLinks.map((social) => (
                          <a
                              key={social.id}
                              href={social.url}
                              target="_blank"
                              rel="noreferrer"
                          >
                            {social.platform} ↗
                          </a>
                      ))}
                    </div>
                )}

                <Link
                    to="/projetos"
                    className={styles.inlineLink}
                >
                  Explorar os meus projetos ↗
                </Link>
              </div>
            </div>

            <div className={styles.contactBottom}>
            <span>
              {isPublished && profile?.full_name
                  ? profile.full_name
                  : "Portefólio"}
            </span>

              <span>Comunicação · Design · Tecnologia</span>
            </div>
          </div>
        </section>
      </main>
  );
}

export default Sobre;
