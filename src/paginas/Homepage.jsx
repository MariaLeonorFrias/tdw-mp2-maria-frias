
import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useHomepageData } from "../supabase/hooks/useHomepage";
import FeaturedProjectsCarousel from "./FeaturedProjectsCarousel";
import ExperiencesTimeline from "./ExperiencesTimeline";
import styles from "./Homepage.module.css";



function getInitials(name) {
  return (name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
}

function SectionHeading({
                          number,
                          label,
                          title,
                          description,
                          linkTo,
                          linkLabel,
                        }) {
  return (
      <div className={styles.sectionHeading} data-reveal>
        <div className={styles.sectionHeadingCopy}>
          <p className={styles.eyebrow}>
            <span>{number}</span> / {label}
          </p>

          <h2 className={styles.sectionTitle}>
            {title}
            <span className={styles.titlePeriod}>.</span>
          </h2>

          {description && (
              <p className={styles.sectionDescription}>{description}</p>
          )}
        </div>

        {linkTo && (
            <Link to={linkTo} className={styles.textLink}>
              {linkLabel}
              <span aria-hidden="true">↗</span>
            </Link>
        )}
      </div>
  );
}

/* ----------------------------------
   PROJECTS SECTION
---------------------------------- */

function ProjectsSection({ projects, error, loading }) {
  return (
      <section id="projetos" className={styles.projectsSection}>
        <div className={styles.container}>
          <SectionHeading
              number="01"
              label="Portefólio"
              title="Projetos selecionados"
              description="Uma seleção de projetos que refletem o meu percurso entre comunicação, design e tecnologia."
              linkTo="/projetos"
              linkLabel="Explorar todos os projetos"
          />

          <FeaturedProjectsCarousel
              projects={projects}
              error={error}
              loading={loading}
          />
        </div>
      </section>
  );
}

/* ----------------------------------
   EXPERIENCES SECTION
---------------------------------- */

function ExperiencesSection({ experiences, error, loading }) {
  return (
      <section id="experiencias" className={styles.experiencesSection}>
        <div className={styles.container}>
          <SectionHeading
              number="02"
              label="Percurso"
              title="Experiência"
              description="O percurso académico e profissional que tem contribuído para o meu desenvolvimento."
              linkTo="/experiencias"
              linkLabel="Ver percurso completo"
          />

          {loading ? (
              <div
                  className={styles.experienceSkeletons}
                  aria-label="A carregar experiências"
                  aria-busy="true"
              >
                {[1, 2].map((item) => (
                    <div key={item} className={styles.experienceSkeleton} />
                ))}
              </div>
          ) : error ? (
              <p className={styles.stateMessage} role="status">
                Não foi possível carregar as experiências.
              </p>
          ) : (
              <ExperiencesTimeline experiences={experiences} />
          )}
        </div>
      </section>
  );
}


/* ----------------------------------
   ABOUT SECTION
---------------------------------- */

function AboutSection({
                        profile,
                        homepage,
                        socialLinks,
                        error,
                        loading,
                      }) {
  const introduction = homepage?.introduction || profile?.biography;

  return (
      <section id="sobre" className={styles.aboutSection}>
        <div className={styles.container}>
          <div className={styles.aboutLayout}>
            <div className={styles.aboutVisual} data-reveal>
              <span className={styles.aboutIndex}>03 / SOBRE MIM</span>

                <div className={styles.portraitFrame}>
                    {homepage?.about_image_url ? (
                        <img
                            src={homepage.about_image_url}
                            alt="Fotografia de apresentação sobre mim"
                            loading="lazy"
                        />
                    ) : (
                        <div className={styles.portraitFallback}>
                            {getInitials(profile?.full_name)}
                        </div>
                    )}
                </div>

              {profile?.location && (
                  <span className={styles.locationTag}>
                {profile.location}
              </span>
              )}

              <span className={styles.visualMark} aria-hidden="true">
              ✳
            </span>
            </div>

            <div className={styles.aboutCopy} data-reveal>
              <p className={styles.eyebrow}>Um pouco sobre mim</p>

              <h2 className={styles.aboutTitle}>
                {loading
                    ? "Em construção."
                    : profile?.full_name
                        ? (
                            <>
                              Olá, sou <span>{profile.full_name}.</span>
                            </>
                        )
                        : "Um pouco sobre mim."}
              </h2>

              {profile?.professional_title && (
                  <p className={styles.professionalTitle}>
                    {profile.professional_title}
                  </p>
              )}

              <div className={styles.biography}>
                {loading
                    ? "A carregar apresentação..."
                    : introduction ||
                    (error
                        ? "Não foi possível carregar a apresentação."
                        : "")}
              </div>

              <div className={styles.aboutLinks}>
                <Link to="/sobre" className={styles.darkButton}>
                  Conhecer o meu percurso
                  <span aria-hidden="true">↗</span>
                </Link>

                {profile?.cv_url && (
                    <a
                        href={profile.cv_url}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.inlineLink}
                    >
                      Consultar CV
                      <span aria-hidden="true">↗</span>
                    </a>
                )}
              </div>

              {socialLinks.length > 0 && (
                  <nav
                      className={styles.socialLinks}
                      aria-label="Redes sociais"
                  >
                    {socialLinks.map((social) => (
                        <a
                            key={social.id}
                            href={social.url}
                            target="_blank"
                            rel="noreferrer"
                        >
                          {social.platform}
                          <span aria-hidden="true"> ↗</span>
                        </a>
                    ))}
                  </nav>
              )}
            </div>
          </div>
        </div>
      </section>
  );
}

/* ----------------------------------
   HOMEPAGE
---------------------------------- */

function Homepage() {
  const {
    homepage,
    projects,
    experiences,
    profile,
    socialLinks,
    errors,
    loading,
  } = useHomepageData();

  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
        !page ||
        reduceMotion ||
        !("IntersectionObserver" in window)
    ) {
      return undefined;
    }

    const targets = page.querySelectorAll("[data-reveal]");

    page.classList.add(styles.revealReady);

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add(styles.revealed);
              currentObserver.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: "0px 0px -36px 0px",
        }
    );

    targets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      page.classList.remove(styles.revealReady);
    };
  }, []);

  return (
      <main ref={pageRef} className={styles.homepage}>

        {/* HERO */}

        <section id="inicio" className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.heroCopy} data-reveal>
              <h1 className={styles.heroTitle}>
                {homepage?.hero_title || "O meu portefólio."}
              </h1>

              <p className={styles.heroSubtitle}>
                {homepage?.hero_subtitle ||
                    profile?.professional_title ||
                    "Comunicação, Design & Tecnologia."}
              </p>

              {homepage?.introduction && (
                  <p className={styles.heroIntroduction}>
                    {homepage.introduction}
                  </p>
              )}

              <div className={styles.heroActions}>
                <Link to="/projetos" className={styles.lightButton}>
                  Explorar projetos
                  <span aria-hidden="true">↘</span>
                </Link>

                <a href="#sobre" className={styles.heroTextLink}>
                  Conhecer-me
                  <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>

            <div className={styles.heroVisual} data-reveal>
                <div className={styles.heroImageFrame}>
                    {homepage?.hero_image_url ? (
                        <img
                            src={homepage.hero_image_url}
                            alt="Imagem de apresentação do portefólio"
                            fetchPriority="high"
                        />
                    ) : (
                        <div className={styles.heroImageFallback}>
                            {getInitials(profile?.full_name) || "MLF"}
                        </div>
                    )}
                </div>

              <span className={styles.heroOrbit} aria-hidden="true">
              ✳
            </span>
            </div>

            <a href="#projetos" className={styles.scrollCue}>
              <span />
              Scroll para explorar
            </a>
          </div>
        </section>

        {/* PROJECTS */}

        <ProjectsSection
            projects={projects}
            error={errors.projects}
            loading={loading}
        />

        {/* EXPERIENCES */}

        <ExperiencesSection
            experiences={experiences}
            error={errors.experiences}
            loading={loading}
        />

        {/* ABOUT */}

        <AboutSection
            profile={profile}
            homepage={homepage}
            socialLinks={socialLinks}
            error={errors.profile}
            loading={loading}
        />

        {/* CONTACT */}

        <section id="contacto" className={styles.contactSection}>
          <div className={styles.container}>
            <div className={styles.contactLayout} data-reveal>
              <h2 className={styles.contactTitle}>
                Vamos criar algo <span>interessante?</span>
              </h2>

              <div className={styles.contactDetails}>
                {profile?.email && (
                    <a
                        className={styles.contactEmail}
                        href={`mailto:${profile.email}`}
                    >
                      {profile.email}
                      <span aria-hidden="true">↗</span>
                    </a>
                )}

                <div className={styles.contactSocials}>
                  {socialLinks.map((social) => (
                      <a
                          key={social.id}
                          href={social.url}
                          target="_blank"
                          rel="noreferrer"
                      >
                        {social.platform}
                      </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
  );
}

export default Homepage;
