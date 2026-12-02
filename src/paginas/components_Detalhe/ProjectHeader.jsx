
export default function ProjectHeader({ project }) {
    if (!project) return null;

    const {
        title,
        category,
        year,
        short_description,
    } = project;

    if (!title && !category && !year && !short_description) {
        return null;
    }

    return (
        <header className="mx-auto w-full max-w-5xl px-6 py-16 md:py-24">
            {category && (
                <p className="mb-5 text-sm font-medium uppercase tracking-widest text-gray-500">
                    {category}
                </p>
            )}

            {title && (
                <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-gray-950 md:text-6xl">
                    {title}
                </h1>
            )}

            {short_description && (
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-600">
                    {short_description}
                </p>
            )}

            {year && (
                <p className="mt-8 text-sm text-gray-400">
                    {year}
                </p>
            )}
        </header>
    );
}
