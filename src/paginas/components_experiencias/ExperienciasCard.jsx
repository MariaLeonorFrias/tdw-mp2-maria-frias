
export default function ExperienceCard({
                                           experience,
                                           isProcessing,
                                           onEdit,
                                           onTogglePublication,
                                           onDelete,
                                           imageUrl,
                                       }) {
    const isPublished = experience.status === "PUBLICADO";

    return (
        <article className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    {imageUrl && (
                        <div className="mb-4 flex h-24 w-32 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-gray-50">
                            <img
                                src={imageUrl}
                                alt={`Imagem de ${experience.organization}`}
                                className="h-full w-full object-contain"
                            />
                        </div>
                    )}

                    <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {experience.type === "ACADEMICA"
                  ? "Académica"
                  : "Profissional"}
            </span>

                        <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                                isPublished
                                    ? "bg-green-50 text-green-700"
                                    : "bg-yellow-50 text-yellow-700"
                            }`}
                        >
              {isPublished ? "Publicado" : "Rascunho"}
            </span>
                    </div>

                    <h2 className="text-lg font-semibold text-gray-900">
                        {experience.title}
                    </h2>

                    <p className="mt-1 text-sm font-medium text-gray-700">
                        {experience.organization}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                        {experience.start_date || "Data não definida"}
                        {" — "}
                        {experience.is_current
                            ? "Atual"
                            : experience.end_date || "Sem data de conclusão"}
                    </p>

                    {experience.location && (
                        <p className="mt-1 text-sm text-gray-500">
                            {experience.location}
                        </p>
                    )}

                    {experience.description && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
                            {experience.description}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={onEdit}
                        disabled={isProcessing}
                        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        onClick={onTogglePublication}
                        disabled={isProcessing}
                        className={`rounded-md border px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${
                            isPublished
                                ? "border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                                : "border-green-300 text-green-700 hover:bg-green-50"
                        }`}
                    >
                        {isProcessing
                            ? "A processar..."
                            : isPublished
                                ? "Retirar publicação"
                                : "Publicar"}
                    </button>

                    <button
                        type="button"
                        onClick={onDelete}
                        disabled={isProcessing}
                        className="rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                        Eliminar
                    </button>
                </div>
            </div>
        </article>
    );
}
