import React from "react";
import { Link } from "react-router-dom";
import styles from "./SobreProjeto.module.css";

const technologies = [
  {
    number: "01",
    name: "React",
    description: "Construção da interface através de componentes reutilizáveis.",
    category: "Frontend",
  },
  {
    number: "02",
    name: "React Router",
    description: "Navegação entre páginas e proteção das rotas privadas.",
    category: "Navigation",
  },
  {
    number: "03",
    name: "TanStack Query",
    description: "Gestão de dados do servidor, cache e operações assíncronas.",
    category: "Data management",
  },
  {
    number: "04",
    name: "Supabase",
    description: "Base de dados PostgreSQL, API e armazenamento de conteúdos.",
    category: "Backend",
  },
  {
    number: "05",
    name: "Firebase",
    description: "Autenticação e gestão de identidade dos utilizadores.",
    category: "Authentication",
  },
  {
    number: "06",
    name: "GitHub Actions",
    description: "Automatização dos processos de integração e entrega contínua.",
    category: "CI/CD",
  },
  {
    number: "07",
    name: "Cloudflare Workers",
    description: "Publicação e disponibilização da aplicação.",
    category: "Deployment",
  },
];

const integrations = [
  {
    name: "GitHub REST API",
    description: "Informação dos repositórios e atividade de desenvolvimento.",
    icon: "GH",
  },
  {
    name: "Google Books",
    description: "Pesquisa e consulta de informação bibliográfica.",
    icon: "BK",
  },
  {
    name: "Google Calendar",
    description: "Integração de informação relacionada com a agenda.",
    icon: "CA",
  },
];

function ArrowIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 17L17 7M7 7h10v10"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GeometricArtwork({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 500 500" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2">
        <path d="M250 30L450 170L250 310L50 170L250 30Z" />
        <path d="M250 52L420 170L250 288L80 170L250 52Z" />
        <path d="M250 74L390 170L250 266L110 170L250 74Z" />
        <path d="M250 190L450 330L250 470L50 330L250 190Z" />
        <path d="M250 212L420 330L250 448L80 330L250 212Z" />
      </g>
    </svg>
  );
}

function SobreProjeto() {
  return (
    <div className={styles.aboutPage}>
      {/* 01 — INTRODUCTION */}
      <section className={styles.intro} id="introduction">
        <div className={styles.introInner}>
          <div className={styles.introTop}>
            <div className={styles.introLabel}></div>

            <span className={styles.introNumber}>CH / 001</span>
          </div>

          <div className={styles.introContent}>
            <div className={styles.introText}>
              <h1 className={styles.introTitle}>
                A space to
                <br />
                <span className={styles.introCoral}>grow.</span>
                <br />
                A place to
                <br />
                <span className={styles.introBlue}>build.</span>
              </h1>

              <p className={styles.introDescription}>
                Mais do que um portefólio. Um espaço onde o percurso profissional, a aprendizagem e
                o futuro se encontram.
              </p>

              <div className={styles.introActions}>
                <a href="#concept" className={styles.introButton}>
                  Explorar o projeto
                  <ArrowIcon />
                </a>

                <span className={styles.introNote}>Designed to evolve.</span>
              </div>
            </div>

            <div className={styles.introArtwork} aria-label="Identidade gráfica do Career Hub">
              <div className={styles.artworkCard}>
                <div className={styles.artworkHeader}>
                  <span>PERSONAL PLATFORM</span>
                  <span>2026</span>
                </div>

                <div className={styles.artworkShapes}>
                  <div className={styles.artworkShapeOne} />
                  <div className={styles.artworkShapeTwo} />
                  <div className={styles.artworkShapeThree} />

                  <div className={styles.artworkCenter}>
                    <span>CAREER</span>
                    <strong>
                      HUB<span>.</span>
                    </strong>
                  </div>
                </div>

                <div className={styles.artworkFooter}>A space for what comes next.</div>
              </div>

              <div className={styles.artworkAccent}>
                <span>01</span>
                <span>GROW / LEARN / BUILD</span>
              </div>
            </div>
          </div>

          <div className={styles.introBottom}>
            <span>01 — INTRODUCTION</span>
            <a href="#concept">SCROLL TO EXPLORE ↓</a>
          </div>
        </div>
      </section>

      {/* 02 — TWO DIMENSIONS */}
      <section className={styles.dimensionsSection} id="concept">
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionNumber}>02 / TWO SIDES</span>
            <span className={styles.sectionLine} />
          </div>

          <div className={styles.dimensionsHeading}>
            <h2>
              Two sides.
              <br />
              <span>One platform.</span>
            </h2>

            <p>
              Duas experiências distintas, ligadas pelo mesmo objetivo: construir e acompanhar uma
              carreira de forma mais consciente.
            </p>
          </div>

          <div className={styles.dimensionCards}>
            <article className={styles.publicCard}>
              <div className={styles.cardTop}>
                <span>01 / PUBLIC SPACE</span>
                <ArrowIcon />
              </div>

              <div className={styles.publicIllustration}>
                <div className={styles.browserWindow}>
                  <div className={styles.browserDots}>
                    <i />
                    <i />
                    <i />
                  </div>

                  <div className={styles.browserContent}>
                    <span className={styles.mockLine} />
                    <span className={styles.mockTitle} />
                    <span className={styles.mockLineShort} />

                    <div className={styles.mockBlocks}>
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                </div>

                <span className={styles.illustrationNumber}>01</span>
              </div>

              <div className={styles.dimensionInfo}>
                <h3>Public Portfolio</h3>

                <p>
                  Uma presença digital para apresentar o meu percurso, competências, experiências e
                  projetos.
                </p>

                <div className={styles.featureTags}>
                  <span>Projects</span>
                  <span>Experience</span>
                  <span>About me</span>
                </div>
              </div>
            </article>

            <article className={styles.privateCard}>
              <div className={styles.cardTop}>
                <span>02 / PRIVATE SPACE</span>
                <ArrowIcon />
              </div>

              <div className={styles.privateIllustration}>
                <div className={styles.dashboardWindow}>
                  <div className={styles.dashboardSidebar}>
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className={styles.dashboardContent}>
                    <span className={styles.dashboardHeading} />

                    <div className={styles.dashboardWidgets}>
                      <i />
                      <i />
                    </div>

                    <div className={styles.dashboardList}>
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>

                <span className={styles.illustrationNumber}>02</span>
              </div>

              <div className={styles.dimensionInfo}>
                <h3>Private Hub</h3>

                <p>
                  Uma área pessoal para gerir o portefólio, acompanhar a evolução e organizar
                  recursos de aprendizagem.
                </p>

                <div className={styles.featureTags}>
                  <span>CMS</span>
                  <span>Learning Hub</span>
                  <span>Management</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 03 — PURPOSE */}
      <section className={`${styles.purposeSection} ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionNumber}>03 / THE PURPOSE</span>
          <span className={styles.sectionLine} />
        </div>

        <div className={styles.purposeGrid}>
          <div>
            <span className={styles.eyebrow}>WHY IT MATTERS</span>

            <h2>
              Built around
              <br />
              <span>my journey.</span>
            </h2>
          </div>

          <div className={styles.purposeList}>
            <article>
              <span>01</span>
              <div>
                <h3>Apresentar</h3>
                <p>
                  Reunir num único espaço o meu percurso, os projetos desenvolvidos e as
                  competências adquiridas.
                </p>
              </div>
            </article>

            <article>
              <span>02</span>
              <div>
                <h3>Organizar</h3>
                <p>
                  Centralizar ferramentas, informação e recursos relevantes para o meu
                  desenvolvimento.
                </p>
              </div>
            </article>

            <article>
              <span>03</span>
              <div>
                <h3>Evoluir</h3>
                <p>
                  Acompanhar a minha aprendizagem e manter um registo da evolução profissional ao
                  longo do tempo.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 04 — TECHNOLOGY */}
      <section className={styles.technologySection}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionNumber}>04 / UNDER THE HOOD</span>
            <span className={styles.sectionLine} />
          </div>

          <div className={styles.technologyHeading}>
            <div>
              <span className={styles.eyebrow}>DESIGNED & DEVELOPED</span>

              <h2>
                Behind the
                <br />
                <span>interface.</span>
              </h2>
            </div>

            <p>
              Uma aplicação construída com uma arquitetura organizada, tecnologias atuais e uma
              preocupação constante com a experiência de utilização.
            </p>
          </div>

          <div className={styles.techGrid}>
            {technologies.map((technology) => (
              <article key={technology.number} className={styles.techCard}>
                <div className={styles.techCardTop}>
                  <span>{technology.number}</span>
                  <span>{technology.category}</span>
                </div>

                <h3>{technology.name}</h3>
                <p>{technology.description}</p>

                <span className={styles.techArrow}>
                  <ArrowIcon />
                </span>
              </article>
            ))}
          </div>

          <div className={styles.integrations}>
            <div className={styles.integrationHeading}>
              <span className={styles.eyebrow}>CONNECTED SERVICES</span>
              <h3>Beyond the platform.</h3>

              <p>
                A ligação a serviços externos permite complementar a informação disponível e
                enriquecer a experiência.
              </p>
            </div>

            <div className={styles.integrationList}>
              {integrations.map((integration) => (
                <div key={integration.name} className={styles.integrationItem}>
                  <div className={styles.integrationIcon}>{integration.icon}</div>

                  <div>
                    <h4>{integration.name}</h4>
                    <p>{integration.description}</p>
                  </div>

                  <ArrowIcon />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 — VISUAL IDENTITY */}
      <section className={`${styles.designSection} ${styles.section}`}>
        <div className={styles.sectionHeader}>
          <span className={styles.sectionNumber}>05 / VISUAL IDENTITY</span>
          <span className={styles.sectionLine} />
        </div>

        <div className={styles.designGrid}>
          <div className={styles.designCopy}>
            <span className={styles.eyebrow}>A CONSISTENT LANGUAGE</span>

            <h2>
              Less noise.
              <br />
              <span>More meaning.</span>
            </h2>

            <p>
              A identidade visual do Career Hub segue uma abordagem minimalista, editorial e
              contemporânea. O objetivo é privilegiar a clareza, a hierarquia da informação e o
              contraste, mantendo uma linguagem consistente em toda a aplicação.
            </p>

            <p>
              Um Design System próprio assegura a reutilização de componentes, padrões e variáveis
              visuais, permitindo que as duas áreas tenham expressões distintas, mas pertençam à
              mesma identidade.
            </p>
          </div>

          <div className={styles.designVisual}>
            <div className={styles.colorPalette}>
              <div className={styles.paletteColor}>
                <span className={styles.blackColor} />
                <span>#111111</span>
              </div>

              <div className={styles.paletteColor}>
                <span className={styles.whiteColor} />
                <span>#FFFFFF</span>
              </div>

              <div className={styles.paletteColor}>
                <span className={styles.peachColor} />
                <span>#E9D8C8</span>
              </div>

              <div className={styles.paletteColor}>
                <span className={styles.coralColor} />
                <span>#CE5B5E</span>
              </div>

              <div className={styles.paletteColor}>
                <span className={styles.oliveColor} />
                <span>#A6A55A</span>
              </div>

              <div className={styles.paletteColor}>
                <span className={styles.blueColor} />
                <span>#879EB6</span>
              </div>
            </div>

            <div className={styles.typeSpecimen}>
              <span>TYPOGRAPHY / MANROPE</span>
              <strong>Aa</strong>
              <span>Clarity through simplicity.</span>
            </div>

            <div className={styles.designGeometry}>
              <GeometricArtwork />
            </div>
          </div>
        </div>
      </section>

      {/* 06 — PROCESS */}
      <section className={styles.processSection}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionNumber}>06 / THE PROCESS</span>
            <span className={styles.sectionLine} />
          </div>

          <div className={styles.processHeading}>
            <h2>
              Built in
              <br />
              <span>stages.</span>
            </h2>

            <p>
              O desenvolvimento foi dividido em etapas, permitindo construir primeiro a estrutura
              fundamental e evoluir progressivamente a aplicação.
            </p>
          </div>

          <div className={styles.timeline}>
            <article>
              <span>01</span>
              <div>
                <h3>Core application</h3>
                <p>Estrutura base, navegação e separação das áreas pública e privada.</p>
              </div>
            </article>

            <article>
              <span>02</span>
              <div>
                <h3>Content management</h3>
                <p>Implementação do CMS, autenticação e operações de gestão de conteúdos.</p>
              </div>
            </article>

            <article>
              <span>03</span>
              <div>
                <h3>Integrations & refinement</h3>
                <p>
                  Integração de serviços externos, aperfeiçoamento visual e automatização da
                  publicação.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 07 — CONCLUSION */}
      <section className={styles.closingSection}>
        <div className={styles.closingGeometry}>
          <GeometricArtwork />
        </div>

        <div className={styles.closingContent}>
          <span className={styles.eyebrow}>THE JOURNEY CONTINUES</span>

          <h2>
            Not just where
            <br />
            I am.
            <br />
            <span>Where I'm going.</span>
          </h2>

          <p>
            O Career Hub é um projeto em evolução. Um espaço que cresce comigo, acompanha novas
            experiências e transforma cada etapa do percurso numa oportunidade de construir algo
            melhor.
          </p>

          <div className={styles.closingActions}>
            <Link to="/" className={styles.closingButton}>
              Voltar ao portefólio
              <ArrowIcon />
            </Link>

            <Link to="/projetos" className={styles.closingLink}>
              Explorar projetos
              <ArrowIcon />
            </Link>
          </div>
        </div>

        <div className={styles.closingFooter}></div>
      </section>
    </div>
  );
}

export default SobreProjeto;
