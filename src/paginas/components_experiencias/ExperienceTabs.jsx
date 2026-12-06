
export default function ExperienceTabs({
                                           activeStatus,
                                           onChange,
                                           publishedCount,
                                           draftCount,
                                       }) {
    return (
        <div className="mb-6 flex gap-6 border-b border-gray-200">
            <button
                type="button"
                onClick={() => onChange("PUBLICADO")}
                className={`relative pb-3 text-sm font-medium transition ${
                    activeStatus === "PUBLICADO"
                        ? "border-b-2 border-gray-900 text-gray-900"
                        : "text-gray-500 hover:text-gray-800"
                }`}
            >
                Publicados

                <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
          {publishedCount}
        </span>
            </button>

            <button
                type="button"
                onClick={() => onChange("RASCUNHO")}
                className={`relative pb-3 text-sm font-medium transition ${
                    activeStatus === "RASCUNHO"
                        ? "border-b-2 border-gray-900 text-gray-900"
                        : "text-gray-500 hover:text-gray-800"
                }`}
            >
                Rascunhos

                <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
          {draftCount}
        </span>
            </button>
        </div>
    );
}
