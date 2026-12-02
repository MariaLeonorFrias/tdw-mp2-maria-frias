
export default function ProjectTechnologies({ technologies }) {
    if (!Array.isArray(technologies) || technologies.length === 0) {
        return null;
    }

    const validTechnologies = technologies.filter(
        (technology) =>
            typeof technology === "string" &&
            technology.trim() !== ""
    );

    if (validTechnologies.length === 0) return null;

    return (
        <section className="mx-auto w-full max-w-5xl px-6 py-12">
            <h2 className="mb-5 text-xl font-semibold text-gray-900">
                Tecnologias e ferramentas
            </h2>

            <div className="flex flex-wrap gap-2">
                {validTechnologies.map((technology, index) => (
                    <span
                        key={`${technology}-${index}`}
                        className="rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700"
                    >
                        {technology}
                    </span>
                ))}
            </div>
        </section>
    );
}
