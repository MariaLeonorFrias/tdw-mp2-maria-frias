
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getPublishedProfile } from "../supabase/services/profileService";
import { getVisibleSocialLinks } from "../supabase/services/socialLinksService";

function Sobre() {
    const [profile, setProfile] = useState(null);
    const [socialLinks, setSocialLinks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let isMounted = true;

        async function loadProfile() {
            try {
                const profileData = await getPublishedProfile();

                if (!isMounted) return;

                setProfile(profileData);

                if (profileData?.id) {
                    const socialData = await getVisibleSocialLinks(
                        profileData.id
                    );

                    if (isMounted) {
                        setSocialLinks(socialData);
                    }
                }
            } catch (err) {
                console.error("Erro ao carregar página Sobre:", err);

                if (isMounted) {
                    setError(true);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            isMounted = false;
        };
    }, []);

    const areas = [
        {
            number: "01",
            title: "UX/UI Design",
            description:
                "Experiência do utilizador, interfaces e avaliação de soluções digitais.",
        },
        {
            number: "02",
            title: "Desenvolvimento Web",
            description:
                "Criação e implementação de experiências e aplicações para a Web.",
        },
        {
            number: "03",
            title: "Comunicação Digital",
            description:
                "Estratégias, conteúdos e formas de comunicar em ambientes digitais.",
        },
    ];

    return (
        <main className="bg-white text-[#202020]">

            {/* 01 — APRESENTAÇÃO */}
            <section className="max-w-7xl mx-auto px-6 pt-16 md:pt-24 pb-20 md:pb-28">

                <div className="text-center mb-16 md:mb-24">
                    <span className="text-xs uppercase tracking-[0.2em] text-[#879EB6]">
                        Portefólio / Apresentação
                    </span>

                    <h1 className="text-5xl md:text-7xl font-semibold tracking-tight mt-5">
                        Sobre mim<span className="text-[#879EB6]">.</span>
                    </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">

                    {/* Fotografia */}
                    <div className="lg:col-span-6">
                        <div className="relative aspect-[4/5] max-h-[650px] overflow-hidden bg-[#F0F0EE]">

                            {profile?.profile_image_url ? (
                                <img
                                    src={profile.profile_image_url}
                                    alt={`Fotografia de ${profile.full_name || "Maria Leonor Frias"}`}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-[#879EB6]">
                                    <span className="text-8xl md:text-9xl font-semibold opacity-60">
                                        ML
                                    </span>
                                    <span className="mt-4 text-xs uppercase tracking-widest text-gray-400">
                                        Fotografia de apresentação
                                    </span>
                                </div>
                            )}

                            {profile?.location && (
                                <div className="absolute bottom-5 left-5 bg-white px-5 py-3">
                                    <span className="text-[10px] uppercase tracking-widest text-gray-400">
                                        Localização
                                    </span>
                                    <p className="text-sm font-medium mt-1">
                                        {profile.location}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Texto de apresentação */}
                    <div className="lg:col-span-5 lg:col-start-8">

                        <span className="text-xs uppercase tracking-[0.2em] text-gray-400">
                            Comunicação · Design · Tecnologia
                        </span>

                        <h2 className="text-4xl md:text-5xl xl:text-6xl font-semibold tracking-tight leading-[1.08] mt-7">
                            Olá, sou{" "}
                            <span className="text-[#879EB6]">
                                {profile?.full_name || "Maria Leonor Frias"}
                            </span>
                            .
                        </h2>

                        <p className="text-lg text-gray-600 mt-7">
                            {profile?.professional_title ||
                                "Estudante de Comunicação e Tecnologias Web."}
                        </p>

                        <div className="mt-8 text-gray-500 leading-[1.9] whitespace-pre-line">
                            {profile?.biography || (
                                <p>
                                    Este espaço será utilizado para apresentar
                                    o meu percurso, os meus interesses e a forma
                                    como encaro a relação entre comunicação,
                                    design e tecnologia.
                                </p>
                            )}
                        </div>

                        {/* Contactos e CV */}
                        <div className="flex flex-wrap items-center gap-5 mt-9">

                            {profile?.email ? (
                                <a
                                    href={`mailto:${profile.email}`}
                                    className="inline-flex items-center gap-3 bg-[#202020] text-white px-6 py-4 text-sm font-medium transition-colors hover:bg-[#879EB6]"
                                >
                                    Entrar em contacto
                                    <span>↗</span>
                                </a>
                            ) : (
                                <span className="inline-flex items-center bg-[#202020] text-white/60 px-6 py-4 text-sm">
                                    Contacto a disponibilizar
                                </span>
                            )}

                            {profile?.cv_url && (
                                <a
                                    href={profile.cv_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 text-sm font-medium border-b border-gray-300 py-3 hover:text-[#879EB6] hover:border-[#879EB6] transition-colors"
                                >
                                    Consultar currículo
                                    <span>↗</span>
                                </a>
                            )}
                        </div>

                        {/* Redes sociais */}
                        <div className="mt-10 pt-7 border-t border-gray-200">
                            <span className="text-xs uppercase tracking-widest text-gray-400">
                                Encontra-me também em
                            </span>

                            <div className="flex flex-wrap gap-x-7 gap-y-3 mt-5">
                                {socialLinks.length > 0 ? (
                                    socialLinks.map((social) => (
                                        <a
                                            key={social.id}
                                            href={social.url}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-sm font-medium text-gray-600 hover:text-[#879EB6] transition-colors"
                                        >
                                            {social.platform} ↗
                                        </a>
                                    ))
                                ) : (
                                    <span className="text-sm text-gray-400">
                                        Ligações para redes sociais a disponibilizar.
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <p className="mt-8 text-xs text-gray-400">
                        Não foi possível atualizar os dados do perfil.
                        A apresentação está a ser mostrada com conteúdo de reserva.
                    </p>
                )}

                {loading && (
                    <p className="mt-6 text-xs text-gray-400">
                        A atualizar informação...
                    </p>
                )}
            </section>

            {/* 02 — ABORDAGEM */}
            <section className="bg-[#F5F5F3] py-20 md:py-28">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16">

                        <div className="md:col-span-4">
                            <span className="text-xs font-semibold tracking-widest uppercase text-[#879EB6]">
                                02 / Abordagem
                            </span>

                            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mt-5">
                                Entre ideias e possibilidades.
                            </h2>
                        </div>

                        <div className="md:col-span-7 md:col-start-6">
                            <p className="text-lg md:text-xl leading-relaxed text-gray-600">
                                Interessa-me explorar a relação entre
                                comunicação, design e tecnologia, procurando
                                compreender como estas áreas se podem
                                complementar na criação de experiências
                                digitais.
                            </p>

                            <p className="text-base leading-relaxed text-gray-500 mt-6">
                                Acredito na importância de pensar para além
                                da componente visual, valorizando também a
                                organização da informação, a experiência das
                                pessoas e a forma como as soluções são
                                desenvolvidas.
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* 03 — ÁREAS DE INTERESSE */}
            <section className="py-20 md:py-28">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="mb-12">
                        <span className="text-xs font-semibold tracking-widest uppercase text-[#879EB6]">
                            03 / Interesses
                        </span>

                        <h2 className="text-4xl md:text-5xl font-semibold tracking-tight mt-4">
                            Áreas que me interessam
                            <span className="text-[#879EB6]">.</span>
                        </h2>

                        <p className="text-gray-500 mt-5 max-w-xl leading-relaxed">
                            Algumas das áreas que orientam a minha formação,
                            curiosidade e desenvolvimento profissional.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-gray-200">
                        {areas.map((area) => (
                            <article
                                key={area.number}
                                className="py-8 pr-8 border-b border-gray-200 sm:odd:border-r sm:odd:pr-8 sm:even:pl-8 lg:even:border-r-0 lg:odd:border-r lg:odd:pr-8 lg:even:pl-8"
                            >
                                <span className="text-xs tracking-widest text-[#879EB6]">
                                    {area.number}
                                </span>

                                <h3 className="text-xl font-semibold mt-5">
                                    {area.title}
                                </h3>

                                <p className="text-sm text-gray-500 leading-relaxed mt-3 max-w-sm">
                                    {area.description}
                                </p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* 04 — VALORES E MOTIVAÇÃO */}
            <section className="bg-[#F5F5F3] py-20 md:py-28">
                <div className="max-w-5xl mx-auto px-6 text-center">

                    <span className="text-xs font-semibold tracking-widest uppercase text-[#879EB6]">
                        04 / Perspetiva
                    </span>

                    <div className="text-5xl text-[#879EB6] mt-10">
                        “
                    </div>

                    <blockquote className="text-2xl md:text-3xl lg:text-4xl font-medium leading-relaxed tracking-tight mt-3">
                        Acredito que cada projeto é uma oportunidade para
                        aprender, experimentar e transformar ideias em
                        experiências com significado.
                    </blockquote>

                    <div className="w-12 h-px bg-[#879EB6] mx-auto mt-10" />

                    <p className="text-xs uppercase tracking-widest text-gray-400 mt-5">
                        Maria Leonor Frias
                    </p>
                </div>
            </section>

            {/* 05 — CONTACTO */}
            <section className="bg-[#202020] text-white py-20 md:py-28">
                <div className="max-w-7xl mx-auto px-6">

                    <span className="text-xs uppercase tracking-widest text-[#879EB6] font-semibold">
                        05 / Contacto
                    </span>

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 mt-7">

                        <div>
                            <h2 className="text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight max-w-3xl leading-tight">
                                Vamos conversar?
                            </h2>

                            <p className="text-gray-400 mt-6 max-w-lg leading-relaxed">
                                Estou disponível para conhecer novas
                                oportunidades, projetos e pessoas.
                            </p>
                        </div>

                        {profile?.email ? (
                            <a
                                href={`mailto:${profile.email}`}
                                className="inline-flex items-center gap-4 text-lg border-b border-white/30 pb-3 hover:text-[#879EB6] transition-colors"
                            >
                                {profile.email}
                                <span>↗</span>
                            </a>
                        ) : (
                            <span className="text-sm text-gray-400 border-b border-white/20 pb-3">
                                Contacto a disponibilizar
                            </span>
                        )}

                    </div>

                    <div className="mt-12">
                        <Link
                            to="/projetos"
                            className="inline-flex items-center gap-3 text-sm text-gray-300 hover:text-[#879EB6] transition-colors"
                        >
                            Explorar os meus projetos
                            <span>↗</span>
                        </Link>
                    </div>
                </div>
            </section>

        </main>
    );
}

export default Sobre;
