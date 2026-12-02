
import {
    getPublicUrl,
    STORAGE_BUCKETS,
} from "../../supabase/storageService";

export default function ProjectHero({ project }) {
    if (!project?.cover_image) return null;

    const imageUrl = project.cover_image.startsWith("http")
        ? project.cover_image
        : getPublicUrl(
            STORAGE_BUCKETS.PROJECTS,
            project.cover_image
        );

    if (!imageUrl) return null;

    return (
        <section className="mx-auto w-full max-w-7xl px-4 md:px-8">
            <div className="overflow-hidden rounded-2xl bg-gray-100">
                <img
                    src={imageUrl}
                    alt={`Imagem de apresentação de ${project.title || "projeto"}`}
                    className="aspect-[16/9] w-full object-cover"
                    loading="eager"
                />
            </div>
        </section>
    );
}
