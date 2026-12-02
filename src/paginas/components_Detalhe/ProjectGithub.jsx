
import { useEffect, useMemo, useState } from "react";

// Extrair o proprietário e o nome do repositório a partir do URL
function getRepositoryInfo(url) {
    try {
        const parsedUrl = new URL(url);

        if (parsedUrl.hostname !== "github.com") return null;

        const parts = parsedUrl.pathname
            .split("/")
            .filter(Boolean);

        if (parts.length < 2) return null;

        return {
            owner: parts[0],
            repo: parts[1].replace(/\.git$/, ""),
        };
    } catch {
        return null;
    }
}

export default function ProjectGithub({ url }) {
    const [isOpen, setIsOpen] = useState(false);
    const [repository, setRepository] = useState(null);
    const [languages, setLanguages] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Memorizar a informação do repositório
    const repositoryInfo = useMemo(() => {
        return getRepositoryInfo(url);
    }, [url]);

    useEffect(() => {
        if (!isOpen || !repositoryInfo) return;

        // Evitar nova consulta se já temos este repositório
        const currentRepositoryName =
            `${repositoryInfo.owner}/${repositoryInfo.repo}`.toLowerCase();

        if (
            repository?.full_name?.toLowerCase() === currentRepositoryName
        ) {
            return;
        }

        let cancelled = false;

        async function fetchRepository() {
            setLoading(true);
            setError("");

            try {
                const baseUrl = `https://api.github.com/repos/${repositoryInfo.owner}/${repositoryInfo.repo}`;

                const [repoResponse, languagesResponse] = await Promise.all([
                    fetch(baseUrl),
                    fetch(`${baseUrl}/languages`),
                ]);

                if (!repoResponse.ok) {
                    throw new Error(
                        "Não foi possível consultar o repositório."
                    );
                }

                const repoData = await repoResponse.json();

                let languagesData = {};

                if (languagesResponse.ok) {
                    languagesData = await languagesResponse.json();
                }

                if (!cancelled) {
                    setRepository(repoData);
                    setLanguages(languagesData);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Erro ao consultar o GitHub."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        fetchRepository();

        return () => {
            cancelled = true;
        };
    }, [isOpen, repository, repositoryInfo]);

    if (!url) return null;

    if (!repositoryInfo) {
        return (
            <section className="mx-auto w-full max-w-5xl px-6 py-8">
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
                >
                    Consultar repositório no GitHub ↗
                </a>
            </section>
        );
    }

    const languageEntries = Object.entries(languages);

    const totalBytes = languageEntries.reduce(
        (total, [, bytes]) => total + bytes,
        0
    );

    return (
        <section className="mx-auto w-full max-w-5xl px-6 py-10">
            <div className="rounded-2xl border border-gray-200 p-6 md:p-8">

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm text-gray-500">
                            Desenvolvimento
                        </p>

                        <h2 className="mt-1 text-xl font-semibold text-gray-900">
                            Código e repositório
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsOpen((current) => !current)}
                        aria-expanded={isOpen}
                        className="rounded-full border border-gray-300 px-5 py-2.5 text-sm font-medium transition hover:bg-gray-50"
                    >
                        {isOpen ? "Ocultar informação" : "Ver repositório"}
                    </button>
                </div>

                {isOpen && (
                    <div className="mt-8 border-t border-gray-200 pt-6">

                        {loading && (
                            <p className="text-sm text-gray-500">
                                A consultar informação do GitHub...
                            </p>
                        )}

                        {error && (
                            <div>
                                <p className="text-sm text-gray-600">
                                    {error}
                                </p>

                                <a
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-3 inline-block text-sm font-medium underline underline-offset-4"
                                >
                                    Abrir diretamente no GitHub ↗
                                </a>
                            </div>
                        )}

                        {repository && (
                            <>
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            {repository.full_name}
                                        </h3>

                                        {repository.description && (
                                            <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                                                {repository.description}
                                            </p>
                                        )}
                                    </div>

                                    <a
                                        href={repository.html_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm font-medium underline underline-offset-4"
                                    >
                                        Abrir GitHub ↗
                                    </a>
                                </div>

                                <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">

                                    {repository.language && (
                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Linguagem principal
                                            </p>

                                            <p className="mt-1 font-medium text-gray-900">
                                                {repository.language}
                                            </p>
                                        </div>
                                    )}

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Stars
                                        </p>

                                        <p className="mt-1 font-medium text-gray-900">
                                            {repository.stargazers_count}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500">
                                            Forks
                                        </p>

                                        <p className="mt-1 font-medium text-gray-900">
                                            {repository.forks_count}
                                        </p>
                                    </div>

                                    {repository.default_branch && (
                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Branch principal
                                            </p>

                                            <p className="mt-1 font-medium text-gray-900">
                                                {repository.default_branch}
                                            </p>
                                        </div>
                                    )}

                                </div>

                                {languageEntries.length > 0 && totalBytes > 0 && (
                                    <div className="mt-8">
                                        <h4 className="mb-4 text-sm font-semibold text-gray-900">
                                            Distribuição de linguagens
                                        </h4>

                                        <div className="flex h-2 overflow-hidden rounded-full bg-gray-100">
                                            {languageEntries.map(([name, bytes]) => (
                                                <div
                                                    key={name}
                                                    title={`${name}: ${((bytes / totalBytes) * 100).toFixed(1)}%`}
                                                    style={{
                                                        width: `${(bytes / totalBytes) * 100}%`,
                                                    }}
                                                    className="bg-gray-800"
                                                />
                                            ))}
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                                            {languageEntries.map(([name, bytes]) => (
                                                <span
                                                    key={name}
                                                    className="text-xs text-gray-600"
                                                >
                                                    {name} · {((bytes / totalBytes) * 100).toFixed(1)}%
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}

                    </div>
                )}
            </div>
        </section>
    );
}
