
export default function ExperiencesHeader({
                                              onNewExperience,
                                              disabled,
                                              showNewButton = true,
                                          }) {
    return (
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                    Experiências
                </h1>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    Gestão de Página
                </p>
            </div>

            {showNewButton && (
                <button
                    type="button"
                    onClick={onNewExperience}
                    disabled={disabled}
                    className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
                >
                    + Nova experiência
                </button>
            )}
        </header>
    );
}
