
import {
    getPublicUrl,
    STORAGE_BUCKETS,
} from "../../supabase/storageService";

function getImageUrl(path) {
    if (!path || typeof path !== "string") return "";

    if (path.startsWith("http")) return path;

    return getPublicUrl(STORAGE_BUCKETS.PROJECTS, path);
}

function getVideoEmbedUrl(url) {
    if (!url) return "";

    try {
        const parsedUrl = new URL(url);

        // YouTube
        if (
            parsedUrl.hostname.includes("youtube.com") ||
            parsedUrl.hostname.includes("youtu.be")
        ) {
            let videoId = "";

            if (parsedUrl.hostname.includes("youtu.be")) {
                videoId = parsedUrl.pathname.slice(1);
            } else {
                videoId = parsedUrl.searchParams.get("v") || "";

                if (!videoId && parsedUrl.pathname.includes("/embed/")) {
                    videoId = parsedUrl.pathname.split("/embed/")[1];
                }
            }

            return videoId
                ? `https://www.youtube.com/embed/${videoId}`
                : "";
        }

        // Vimeo
        if (parsedUrl.hostname.includes("vimeo.com")) {
            const videoId = parsedUrl.pathname.split("/").filter(Boolean).pop();

            return videoId
                ? `https://player.vimeo.com/video/${videoId}`
                : "";
        }

        return "";
    } catch {
        return "";
    }
}

function SectionImage({ url, alt, caption }) {
    const imageUrl = getImageUrl(url);

    if (!imageUrl) return null;

    return (
        <figure className="my-8">
            <img
                src={imageUrl}
                alt={alt || ""}
                className="w-full rounded-xl object-cover"
                loading="lazy"
            />

            {caption && (
                <figcaption className="mt-3 text-center text-sm text-gray-500">
                    {caption}
                </figcaption>
            )}
        </figure>
    );
}

function TextSection({ section }) {
    const content = section.content || {};

    if (!content.text?.trim() && !section.title) return null;

    return (
        <section className="py-8">
            {section.title && (
                <h2 className="mb-5 text-2xl font-semibold text-gray-900">
                    {section.title}
                </h2>
            )}

            {content.text && (
                <div className="max-w-3xl whitespace-pre-line text-base leading-8 text-gray-600">
                    {content.text}
                </div>
            )}
        </section>
    );
}

function ImageSection({ section }) {
    const content = section.content || {};

    if (!content.url) return null;

    return (
        <section className="py-6">
            {section.title && (
                <h2 className="mb-5 text-2xl font-semibold text-gray-900">
                    {section.title}
                </h2>
            )}

            <SectionImage
                url={content.url}
                alt={content.alt}
                caption={content.caption}
            />
        </section>
    );
}

function GallerySection({ section }) {
    const content = section.content || {};

    const images = Array.isArray(content.images)
        ? content.images.filter((image) => image?.url)
        : [];

    if (images.length === 0) return null;

    return (
        <section className="py-8">
            {section.title && (
                <h2 className="mb-6 text-2xl font-semibold text-gray-900">
                    {section.title}
                </h2>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {images.map((image, index) => (
                    <SectionImage
                        key={`${image.url}-${index}`}
                        url={image.url}
                        alt={image.alt}
                        caption={image.caption}
                    />
                ))}
            </div>
        </section>
    );
}

function TextImageSection({ section }) {
    const content = section.content || {};

    const hasText = Boolean(content.text?.trim());
    const hasImage = Boolean(content.image_url);

    if (!hasText && !hasImage && !section.title) return null;

    const imageOnRight = content.image_position === "right";

    return (
        <section className="py-10">
            {section.title && (
                <h2 className="mb-6 text-2xl font-semibold text-gray-900">
                    {section.title}
                </h2>
            )}

            <div
                className={`grid items-center gap-8 md:grid-cols-2 ${
                    imageOnRight ? "" : "md:[&>*:first-child]:order-2"
                }`}
            >
                {hasImage && (
                    <div>
                        <SectionImage
                            url={content.image_url}
                            alt={content.image_alt}
                        />
                    </div>
                )}

                {hasText && (
                    <div className="whitespace-pre-line text-base leading-8 text-gray-600">
                        {content.text}
                    </div>
                )}
            </div>
        </section>
    );
}

function VideoSection({ section }) {
    const content = section.content || {};
    const embedUrl = getVideoEmbedUrl(content.url);

    if (!embedUrl) return null;

    return (
        <section className="py-8">
            {section.title && (
                <h2 className="mb-5 text-2xl font-semibold text-gray-900">
                    {section.title}
                </h2>
            )}

            <div className="aspect-video overflow-hidden rounded-xl bg-gray-100">
                <iframe
                    src={embedUrl}
                    title={section.title || "Vídeo do projeto"}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                />
            </div>
        </section>
    );
}

function LinkSection({ section }) {
    const content = section.content || {};

    if (!content.url) return null;

    return (
        <section className="py-6">
            {section.title && (
                <h2 className="mb-4 text-2xl font-semibold text-gray-900">
                    {section.title}
                </h2>
            )}

            <a
                href={content.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-900 underline underline-offset-4 transition hover:text-gray-500"
            >
                {content.label || "Consultar ligação"}
                <span aria-hidden="true">↗</span>
            </a>
        </section>
    );
}

function renderSection(section) {
    switch (section.section_type) {
        case "text":
            return <TextSection section={section} />;

        case "image":
            return <ImageSection section={section} />;

        case "gallery":
            return <GallerySection section={section} />;

        case "text_image":
            return <TextImageSection section={section} />;

        case "video":
            return <VideoSection section={section} />;

        case "link":
            return <LinkSection section={section} />;

        default:
            return null;
    }
}

export default function ProjectSections({ sections = [] }) {
    if (!Array.isArray(sections) || sections.length === 0) {
        return null;
    }

    const validSections = sections.filter(
        (section) => section && section.section_type
    );

    if (validSections.length === 0) return null;

    return (
        <div className="mx-auto w-full max-w-5xl px-6 py-12">
            {validSections.map((section) => (
                <div key={section.id}>
                    {renderSection(section)}
                </div>
            ))}
        </div>
    );
}
