
import React from "react";
import { Link } from "react-router-dom";
import { useHomepageData } from "../supabase/hooks/useHomepage";

// Formatar datas das experiências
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

// Secção de projetos
function ProjectsSection({ projects, error, loading }) {
    return (
        <section id="projetos" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-6">

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <span className="text-sm font-semibold tracking-widest uppercase text-[#879EB6]">
                            01 / Portefólio
                        </span>

                        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-[#202020] mt-3">
                            Projetos selecionados<span className="text-[#879EB6]">.</span>
                        </h2>

                        <p className="text-gray-500 mt-4 max-w-md leading-relaxed">
                            Uma seleção de projetos que refletem o meu percurso
                            entre comunicação, design e tecnologia.
                        </p>
                    </div>

                    <Link
                        to="/portfolio"
                        className="inline-flex items-center gap-3 text-sm font-semibold hover:text-[#879EB6] transition-colors"
                    >
                        Explorar todos os projetos
                        <span className="text-xl">↗</span>
                    </Link>
                </div>

                {loading ? (
                    <div className="grid md:grid-cols-3 gap-6">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-72 bg-gray-100 animate-pulse rounded-sm"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <p className="text-gray-500 py-10">
                        Não foi possível carregar os projetos neste momento.
                    </p>
                ) : projects.length > 0 ? (
                    <div className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory">
                        {projects.map((project) => (
                            <article
                                key={project.id}
                                className="group min-w-[82%] sm:min-w-[48%] lg:min-w-[32%] snap-start"
                            >
                                <Link
                                    to={`/portfolio/${project.slug || project.id}`}
                                    className="block"
                                >
                                    <div className="relative aspect-[4/3] bg-[#F0F0EE] overflow-hidden">
                                        {project.cover_image_url ? (
                                            <img
                                                src={project.cover_image_url}
                                                alt={`Capa do projeto ${project.title}`}
                                                loading="lazy"
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <span className="text-6xl font-semibold text-[#879EB6]">
                                                    {project.title?.charAt(0)}
                                                </span>
                                            </div>
                                        )}

                                        <span className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white flex items-center justify-center text-xl opacity-0 group-hover:opacity-100 transition-opacity">
                                            ↗
                                        </span>
                                    </div>

                                    <div className="flex justify-between items-start gap-4 mt-5">
                                        <div>
                                            <h3 className="text-xl font-semibold text-[#202020] group-hover:text-[#879EB6] transition-colors">
                                                {project.title}
                                            </h3>

                                            <p className="text-sm text-gray-500 mt-2 leading-relaxed line-clamp-2">
                                                {project.short_description}
                                            </p>

                                            <span className="block text-xs text-gray-400 mt-3">
                                                {project.category}
                                            </span>
                                        </div>

                                        <span className="text-sm text-gray-400 shrink-0">
                                            {project.year}
                                        </span>
                                    </div>
                                </Link>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 py-10">
                        Os projetos selecionados serão apresentados aqui.
                    </p>
                )}

                {projects.length > 1 && (
                    <p className="text-xs text-gray-400 mt-2">
                        Desliza horizontalmente para explorar os projetos →
                    </p>
                )}
            </div>
        </section>
    );
}

// Secção de experiências
function ExperiencesSection({ experiences, error, loading }) {
    return (
        <section id="experiencias" className="py-24 bg-[#F5F5F3]">
            <div className="max-w-7xl mx-auto px-6">

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <span className="text-sm font-semibold tracking-widest uppercase text-[#879EB6]">
                            02 / Percurso
                        </span>

                        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mt-3">
                            Experiência<span className="text-[#879EB6]">.</span>
                        </h2>

                        <p className="text-gray-500 mt-4 max-w-md leading-relaxed">
                            O percurso académico e profissional que tem
                            contribuído para o meu desenvolvimento.
                        </p>
                    </div>

                    <Link
                        to="/experiencias"
                        className="inline-flex items-center gap-3 text-sm font-semibold hover:text-[#879EB6] transition-colors"
                    >
                        Ver percurso completo
                        <span className="text-xl">↗</span>
                    </Link>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2].map((item) => (
                            <div key={item} className="h-24 bg-white animate-pulse" />
                        ))}
                    </div>
                ) : error ? (
                    <p className="text-gray-500">
                        Não foi possível carregar as experiências.
                    </p>
                ) : experiences.length > 0 ? (
                    <div className="border-t border-gray-300">
                        {experiences.map((experience) => (
                            <article
                                key={experience.id}
                                className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-4 py-7 border-b border-gray-300"
                            >
                                <div>
                                    <span className="text-xs tracking-widest uppercase text-gray-400">
                                        {experience.type}
                                    </span>

                                    <h3 className="text-xl md:text-2xl font-semibold mt-2">
                                        {experience.title}
                                    </h3>

                                    <p className="text-gray-500 mt-1">
                                        {experience.organization}
                                    </p>

                                    {experience.description && (
                                        <p className="text-sm text-gray-500 mt-3 max-w-2xl leading-relaxed">
                                            {experience.description}
                                        </p>
                                    )}
                                </div>

                                <div className="md:text-right">
                                    <span className="text-sm text-gray-500">
                                        {getExperiencePeriod(experience)}
                                    </span>

                                    {experience.location && (
                                        <p className="text-xs text-gray-400 mt-2">
                                            {experience.location}
                                        </p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 py-8">
                        O percurso será apresentado aqui.
                    </p>
                )}
            </div>
        </section>
    );
}

// Secção sobre mim
function AboutSection({ profile, homepage, socialLinks, error, loading }) {
    const introduction = homepage?.introduction || profile?.biography;

    return (
        <section id="sobre" className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-6">

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-24 items-center">

                    <div className="relative">
                        <div className="aspect-[4/5] max-w-lg bg-[#F0F0EE] overflow-hidden">
                            {profile?.profile_image_url ? (
                                <img
                                    src={profile.profile_image_url}
                                    alt={`Retrato de ${profile.full_name}`}
                                    loading="lazy"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#879EB6] text-8xl font-semibold">
                                    ML
                                </div>
                            )}
                        </div>

                        <div className="absolute -bottom-5 -right-3 md:-right-5 bg-[#879EB6] text-white px-6 py-5">
                            <span className="text-xs uppercase tracking-widest">
                                Comunicação
                            </span>
                            <p className="text-lg font-semibold">
                                Design & Tecnologia
                            </p>
                        </div>
                    </div>

                    <div>
                        <span className="text-sm font-semibold tracking-widest uppercase text-[#879EB6]">
                            03 / Sobre mim
                        </span>

                        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mt-4 leading-tight">
                            {loading
                                ? "Um pouco sobre mim."
                                : profile?.full_name
                                    ? `Olá, sou ${profile.full_name}.`
                                    : "Um pouco sobre mim."
                            }
                        </h2>

                        {profile?.professional_title && (
                            <p className="text-[#879EB6] font-medium mt-4">
                                {profile.professional_title}
                            </p>
                        )}

                        <div className="mt-7 text-gray-500 leading-relaxed whitespace-pre-line">
                            {loading ? (
                                "A carregar apresentação..."
                            ) : introduction ? (
                                introduction
                            ) : error ? (
                                "Não foi possível carregar a apresentação."
                            ) : (
                                "A minha apresentação será disponibilizada em breve."
                            )}
                        </div>

                        <div className="flex flex-wrap gap-5 mt-9">
                            <Link
                                to="/sobre"
                                className="inline-flex items-center gap-3 bg-[#202020] text-white px-6 py-4 text-sm font-semibold hover:bg-[#879EB6] transition-colors"
                            >
                                Conhecer o meu percurso
                                <span>↗</span>
                            </Link>

                            {profile?.cv_url && (
                                <a
                                    href={profile.cv_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 text-sm font-semibold border-b border-[#202020] py-3 hover:text-[#879EB6] hover:border-[#879EB6] transition-colors"
                                >
                                    Consultar CV
                                    <span>↗</span>
                                </a>
                            )}
                        </div>

                        {socialLinks.length > 0 && (
                            <div className="flex flex-wrap gap-5 mt-10 pt-6 border-t border-gray-200">
                                {socialLinks.map((social) => (
                                    <a
                                        key={social.id}
                                        href={social.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-sm text-gray-500 hover:text-[#879EB6] transition-colors"
                                    >
                                        {social.platform} ↗
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

// Homepage
function Homepage() {
    const {
        homepage,
        projects,
        experiences,
        profile,
        socialLinks,
        errors,
        loading
    } = useHomepageData();

    return (
        <div className="bg-white text-[#202020]">

            {/* HERO */}
            <section className="bg-[#879EB6] min-h-[620px] flex items-center overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 py-20 w-full">

                    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-14 items-center">

                        <div>
                            <span className="text-xs font-semibold tracking-[0.2em] uppercase text-white/80">
                                Academic & Creative Portfolio
                            </span>

                            <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-semibold tracking-tight leading-[0.98] mt-8">
                                {homepage?.hero_title || "O meu portefólio."}
                            </h1>

                            <p className="text-xl md:text-2xl mt-7 max-w-xl leading-relaxed text-white">
                                {homepage?.hero_subtitle ||
                                    profile?.professional_title ||
                                    "Comunicação, Design & Tecnologia."
                                }
                            </p>

                            {homepage?.introduction && (
                                <p className="mt-6 max-w-lg text-sm md:text-base leading-relaxed text-white/85">
                                    {homepage.introduction}
                                </p>
                            )}

                            <div className="flex flex-wrap gap-4 mt-10">
                                <Link
                                    to="/portfolio"
                                    className="inline-flex items-center gap-4 bg-[#202020] text-white px-7 py-4 text-sm font-semibold hover:bg-white hover:text-[#202020] transition-colors"
                                >
                                    Explorar projetos
                                    <span className="text-lg">↗</span>
                                </Link>

                                <Link
                                    to="/sobre"
                                    className="inline-flex items-center gap-3 border border-white/70 text-white px-7 py-4 text-sm font-semibold hover:bg-white hover:text-[#202020] transition-colors"
                                >
                                    Sobre mim
                                </Link>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="aspect-[4/5] max-h-[520px] overflow-hidden bg-white/20">
                                {homepage?.hero_image_url ? (
                                    <img
                                        src={homepage.hero_image_url}
                                        alt="Imagem de apresentação do portefólio"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-white">
                                        <span className="text-8xl font-semibold">
                                            ML.
                                        </span>
                                    </div>
                                )}
                            </div>

                            <span className="absolute -bottom-5 -left-5 bg-white px-5 py-4 text-xs tracking-widest uppercase">
                                Portfolio — 2026
                            </span>
                        </div>

                    </div>
                </div>
            </section>

            {/* PROJETOS */}
            <ProjectsSection
                projects={projects}
                error={errors.projects}
                loading={loading}
            />

            {/* EXPERIÊNCIAS */}
            <ExperiencesSection
                experiences={experiences}
                error={errors.experiences}
                loading={loading}
            />

            {/* SOBRE MIM */}
            <AboutSection
                profile={profile}
                homepage={homepage}
                socialLinks={socialLinks}
                error={errors.profile}
                loading={loading}
            />

            {/* CTA */}
            <section className="bg-[#202020] text-white py-24">
                <div className="max-w-7xl mx-auto px-6">

                    <span className="text-xs uppercase tracking-widest text-[#879EB6] font-semibold">
                        Vamos conversar?
                    </span>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 mt-6">

                        <h2 className="text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight max-w-3xl leading-tight">
                            Vamos criar algo interessante<span className="text-[#879EB6]">?</span>
                        </h2>

                        <div className="flex flex-col gap-5 shrink-0">
                            {profile?.email && (
                                <a
                                    href={`mailto:${profile.email}`}
                                    className="text-lg border-b border-white/30 pb-3 hover:text-[#879EB6] transition-colors"
                                >
                                    {profile.email} ↗
                                </a>
                            )}

                            <Link
                                to="/sobre"
                                className="inline-flex items-center gap-3 text-sm font-semibold"
                            >
                                Saber mais sobre mim
                                <span className="text-xl text-[#879EB6]">↗</span>
                            </Link>
                        </div>

                    </div>
                </div>
            </section>

        </div>
    );
}

export default Homepage;
