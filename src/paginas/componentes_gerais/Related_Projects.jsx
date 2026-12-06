
import { Link } from "react-router-dom";
import {
    getPublicUrl,
    STORAGE_BUCKETS,
} from "../../supabase/storageService";

export default function RelatedProjects({
                                            projects = [],
                                            currentProjectId,
                                        }) {
    const relatedProjects = projects
        .filter(
            (project) =>
                project.id !== currentProjectId &&
                project.status === "PUBLICADO"
        )
        .slice(0, 3);

    if (relatedProjects.length === 0) return null;

    return (
        <section className="mx-auto w-full max-w-7xl px-6 py-20">
            <div className="mb-8">
                <p className="text-sm text-gray-500">
                    Continua a explorar
                </p>

                <h2 className="mt-2 text-2xl font-semibold text-gray-900">
                    Outros projetos
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {relatedProjects.map((project) => {
                    const imageUrl = project.cover_image
                        ? project.cover_image.startsWith("http")
                            ? project.cover_image
                            : getPublicUrl(
                                STORAGE_BUCKETS.PROJECTS,
                                project.cover_image
                            )
                        : "";

                    return (
                        <Link
                            key={project.id}
                            to={`/portfolio/${project.slug}`}
                            className="group block"
                        >
                            {imageUrl && (
                                <div className="overflow-hidden rounded-xl bg-gray-100">
                                    <img
                                        src={imageUrl}
                                        alt={`Capa de ${project.title}`}
                                        className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105"
                                        loading="lazy"
                                    />
                                </div>
                            )}

                            <div className="mt-4">
                                {project.category && (
                                    <p className="text-xs uppercase tracking-wider text-gray-500">
                                        {project.category}
                                    </p>
                                )}

                                <h3 className="mt-2 text-lg font-medium text-gray-900 transition group-hover:text-gray-500">
                                    {project.title}
                                </h3>

                                {project.short_description && (
                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-600">
                                        {project.short_description}
                                    </p>
                                )}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}
