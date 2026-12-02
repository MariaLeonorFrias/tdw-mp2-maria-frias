
import React, { useEffect, useState } from "react";
import { getPublishedExperiences } from "../supabase/services/experiencesService";
function formatDate(date) {
    if (!date) return "";

    const [year, month] = date.split("-");
    const dateObject = new Date(Number(year), Number(month) - 1);

    return dateObject.toLocaleDateString("pt-PT", {
        month: "long",
        year: "numeric"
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
        <article className="relative grid gap-3 md:grid-cols-[180px_1fr] md:gap-10">

            {/* Datas */}
            <div className="md:pt-1">
                <p className="text-sm font-medium text-[#879EB6]">
                    {getExperiencePeriod(experience)}
                </p>
            </div>

            {/* Conteúdo */}
            <div className="relative border-l border-gray-200 pb-12 pl-7 md:pl-9">

                {/* Marcador da timeline */}
                <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-[#879EB6] ring-4 ring-white" />

                <h3 className="text-xl font-semibold text-gray-900">
                    {experience.title}
                </h3>

                {experience.organization && (
                    <p className="mt-1 text-base font-medium text-gray-600">
                        {experience.organization}
                    </p>
                )}

                {experience.location && (
                    <p className="mt-2 text-sm text-gray-400">
                        {experience.location}
                    </p>
                )}

                {experience.description && (
                    <p className="mt-4 whitespace-pre-line text-sm leading-7 text-gray-500">
                        {experience.description}
                    </p>
                )}

                {experience.is_current && (
                    <span className="mt-4 inline-flex rounded-full bg-[#879EB6]/10 px-3 py-1 text-xs font-medium text-[#647F9B]">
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
        <section className="mt-16 first:mt-0">

            <div className="mb-10">
                <p className="text-sm text-gray-400">
                    {description}
                </p>

                <h2 className="mt-2 text-2xl font-semibold text-gray-900">
                    {title}
                </h2>
            </div>

            <div>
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

                // Carregar mais do que as 3 experiências
                // utilizadas como pré-visualização na Homepage.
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
        <div className="min-h-screen bg-white">

            {/* Cabeçalho */}
            <section className="px-6 pb-16 pt-20 md:px-12 lg:px-20">
                <div className="mx-auto max-w-7xl">

                    <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-[#879EB6]">
                        Percurso
                    </p>

                    <div className="max-w-3xl">
                        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-gray-900 md:text-6xl">
                            Experiências que contribuem para o meu percurso.
                        </h1>

                        <p className="mt-6 max-w-2xl text-base leading-7 text-gray-500 md:text-lg">
                            Um percurso em constante construção, marcado
                            pela aprendizagem, exploração de diferentes
                            áreas e desenvolvimento de novas competências.
                        </p>
                    </div>

                    <div className="mt-12 border-b border-gray-200" />

                </div>
            </section>

            {/* Conteúdo */}
            <section className="px-6 pb-24 md:px-12 lg:px-20">
                <div className="mx-auto max-w-7xl">

                    {loading && (
                        <div className="py-12 text-sm text-gray-400">
                            A carregar experiências...
                        </div>
                    )}

                    {!loading && error && (
                        <div className="rounded-xl border border-red-100 bg-red-50 p-8 text-center">
                            <p className="text-sm text-red-700">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() => setRetryCount(count => count + 1)}
                                className="mt-4 text-sm font-medium text-red-800 underline"
                            >
                                Tentar novamente
                            </button>
                        </div>
                    )}

                    {!loading && !error && experiences.length === 0 && (
                        <div className="rounded-xl border border-dashed border-gray-300 px-6 py-20 text-center">
                            <h2 className="text-xl font-medium text-gray-800">
                                Ainda não existem experiências disponíveis.
                            </h2>

                            <p className="mt-3 text-sm text-gray-500">
                                O meu percurso será apresentado aqui
                                assim que as experiências forem publicadas.
                            </p>
                        </div>
                    )}

                    {!loading && !error && experiences.length > 0 && (
                        <div className="max-w-5xl">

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

        </div>
    );
}

export default Experiencias;
