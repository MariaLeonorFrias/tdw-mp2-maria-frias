
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
    getUserLibrary,
    saveBookToLibrary,
    updateBookCollections,
    removeBookFromLibrary,
    searchBooks,
    getBookById,
} from "../../supabase/services/livrosService";

function PerfilCMS() {
    const [activeSection, setActiveSection] = useState("todos");

    // Biblioteca
    const [libraryItems, setLibraryItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [savingItemId, setSavingItemId] = useState(null);

    // Pesquisa bibliográfica
    const [referenceQuery, setReferenceQuery] = useState("");
    const [referenceResults, setReferenceResults] = useState([]);
    const [searchingReferences, setSearchingReferences] = useState(false);
    const [referenceError, setReferenceError] = useState("");
    const [selectedReference, setSelectedReference] = useState(null);
    const [loadingReferenceDetails, setLoadingReferenceDetails] = useState(false);
    const [savingReference, setSavingReference] = useState(false);
    const [saveMessage, setSaveMessage] = useState("");

    // Carregar biblioteca pessoal
    const loadLibrary = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const items = await getUserLibrary();
            setLibraryItems(items);
        } catch (err) {
            setError(err.message || "Não foi possível carregar a biblioteca.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadLibrary();
    }, [loadLibrary]);

    // Aplicar filtro selecionado
    const visibleItems = useMemo(() => {
        if (activeSection === "favoritos") {
            return libraryItems.filter((item) => item.is_favorite);
        }

        if (activeSection === "bibliografia") {
            return libraryItems.filter((item) => item.is_bibliography);
        }

        return libraryItems;
    }, [libraryItems, activeSection]);

    // Pesquisar referências
    const handleSearchReference = async (event) => {
        event.preventDefault();

        const query = referenceQuery.trim();

        if (!query) {
            setReferenceError("Introduz um título, ISBN ou link.");
            return;
        }

        setSearchingReferences(true);
        setReferenceError("");
        setReferenceResults([]);
        setSelectedReference(null);
        setSaveMessage("");

        try {
            const googleBooksId = query.match(/[?&]id=([^&]+)/)?.[1];

            if (
                googleBooksId &&
                (query.includes("books.google.") ||
                    query.includes("google.com/books"))
            ) {
                const book = await getBookById(
                    decodeURIComponent(googleBooksId)
                );

                setReferenceResults([book]);
            } else {
                const cleanISBN = query.replace(/[-\s]/g, "");

                const searchQuery = /^\d{10}(\d{3})?$/.test(cleanISBN)
                    ? `isbn:${cleanISBN}`
                    : query;

                const result = await searchBooks({
                    query: searchQuery,
                    maxResults: 8,
                    orderBy: "relevance",
                });

                setReferenceResults(result.books || []);

                if (!result.books?.length) {
                    setReferenceError(
                        "Não foram encontradas referências. Experimenta outro título ou ISBN."
                    );
                }
            }
        } catch (err) {
            setReferenceError(
                err.message || "Não foi possível pesquisar esta referência."
            );
        } finally {
            setSearchingReferences(false);
        }
    };

    // Consultar detalhes
    const handleSelectReference = async (book) => {
        setLoadingReferenceDetails(true);
        setReferenceError("");
        setSelectedReference(null);

        try {
            const details = await getBookById(book.id);
            setSelectedReference(details);
        } catch (err) {
            setReferenceError(
                err.message || "Não foi possível carregar os detalhes."
            );
        } finally {
            setLoadingReferenceDetails(false);
        }
    };

    // Guardar na Bibliografia útil
    const handleSaveReference = async () => {
        if (!selectedReference) return;

        setSavingReference(true);
        setReferenceError("");
        setSaveMessage("");

        try {
            await saveBookToLibrary(selectedReference, {
                isBibliography: true,
            });

            await loadLibrary();

            setSaveMessage("Referência adicionada à tua bibliografia.");
            setSelectedReference(null);
            setReferenceResults([]);
            setReferenceQuery("");
        } catch (err) {
            setReferenceError(
                err.message || "Não foi possível guardar a referência."
            );
        } finally {
            setSavingReference(false);
        }
    };

    // Alternar pertença às coleções
    const handleToggleCollection = async (item, collection) => {
        setSavingItemId(item.id);
        setError("");

        try {
            const updatedCollections =
                collection === "favorite"
                    ? { isFavorite: !item.is_favorite }
                    : { isBibliography: !item.is_bibliography };

            await updateBookCollections(item.id, updatedCollections);

            await loadLibrary();
        } catch (err) {
            setError(
                err.message || "Não foi possível atualizar o livro."
            );
        } finally {
            setSavingItemId(null);
        }
    };

    // Eliminar definitivamente
    const handleDeleteItem = async (item) => {
        const confirmed = window.confirm(
            `Queres eliminar "${item.title}" da tua biblioteca? Esta ação é definitiva.`
        );

        if (!confirmed) return;

        setSavingItemId(item.id);
        setError("");

        try {
            await removeBookFromLibrary(item.id);

            setLibraryItems((current) =>
                current.filter((libraryItem) => libraryItem.id !== item.id)
            );
        } catch (err) {
            setError(
                err.message || "Não foi possível eliminar o registo."
            );
        } finally {
            setSavingItemId(null);
        }
    };

    const navigationItems = [
        { id: "todos", label: "Todos" },
        { id: "favoritos", label: "Favoritos" },
        { id: "bibliografia", label: "Bibliografia útil" },
    ];

    return (
        <div className="space-y-10">

            {/* Cabeçalho */}
            <header>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
                    A minha biblioteca
                </h1>

                <p className="text-sm text-gray-400 mt-2">
                    Os livros e referências que guardaste para a tua aprendizagem.
                </p>
            </header>

            {/* Navegação */}
            <nav className="flex gap-8 border-b border-gray-200 overflow-x-auto">
                {navigationItems.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSection(item.id)}
                        className={`pb-4 text-sm whitespace-nowrap transition-colors ${
                            activeSection === item.id
                                ? "border-b-2 border-black text-black font-medium"
                                : "text-gray-400 hover:text-black"
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </nav>

            {error && (
                <p className="text-sm text-red-600" role="alert">
                    {error}
                </p>
            )}

            {/* TODOS / FAVORITOS / BIBLIOGRAFIA */}
            <section className="space-y-6">

                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold">
                            {activeSection === "todos"
                                ? "Todos os itens"
                                : activeSection === "favoritos"
                                    ? "Os meus favoritos"
                                    : "Bibliografia útil"}
                        </h2>
                    </div>

                    {activeSection === "bibliografia" && (
                        <button
                            type="button"
                            onClick={() => {
                                setReferenceError("");
                                setReferenceResults([]);
                                setSelectedReference(null);
                                document.getElementById("reference-search")?.focus();
                            }}
                            className="text-sm font-medium underline underline-offset-4 hover:text-gray-500"
                        >
                            Adicionar referência
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="py-16 text-center">
                        <p className="text-sm text-gray-500">
                            A carregar biblioteca...
                        </p>
                    </div>
                ) : visibleItems.length === 0 ? (
                    <div className="py-20 text-center border border-dashed border-gray-200 rounded-xl">
                        <div className="text-3xl text-gray-300 mb-4">
                            {activeSection === "favoritos" ? "♡" : "▤"}
                        </div>

                        <h3 className="font-medium">
                            {activeSection === "todos"
                                ? "A tua biblioteca está vazia"
                                : activeSection === "favoritos"
                                    ? "Ainda não tens favoritos"
                                    : "Ainda não tens referências guardadas"}
                        </h3>

                        <p className="text-sm text-gray-400 mt-2">
                            {activeSection === "favoritos"
                                ? "Explora o Learning Hub e guarda os livros que te interessam."
                                : activeSection === "bibliografia"
                                    ? "Pesquisa e adiciona referências importantes para a tua formação."
                                    : "Os livros e referências que guardares aparecerão aqui."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
                        {visibleItems.map((item) => (
                            <article
                                key={item.id}
                                className="group min-w-0"
                            >
                                <div className="relative bg-gray-100 rounded-xl overflow-hidden aspect-[3/4] flex items-center justify-center">
                                    {item.thumbnail ? (
                                        <img
                                            src={item.thumbnail}
                                            alt={`Capa de ${item.title}`}
                                            loading="lazy"
                                            className="w-full h-full object-contain"
                                        />
                                    ) : (
                                        <span className="text-gray-400 text-sm">
                                            Sem capa disponível
                                        </span>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDeleteItem(item)
                                        }
                                        disabled={savingItemId === item.id}
                                        aria-label={`Eliminar ${item.title}`}
                                        title="Eliminar da biblioteca"
                                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white text-gray-500 flex items-center justify-center shadow-sm hover:text-red-500 transition-colors disabled:opacity-50"
                                    >
                                        {savingItemId === item.id ? "..." : "×"}
                                    </button>
                                </div>

                                <h3 className="font-medium text-sm leading-snug line-clamp-2 mt-4">
                                    {item.title}
                                </h3>

                                <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                                    {item.authors?.join(", ") || "Autor desconhecido"}
                                </p>

                                <p className="text-xs text-gray-400 mt-2">
                                    {item.published_date || "Data não disponível"}
                                </p>

                                {/* Coleções */}
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {item.is_favorite && (
                                        <span className="text-[10px] px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                                            ♥ Favorito
                                        </span>
                                    )}

                                    {item.is_bibliography && (
                                        <span className="text-[10px] px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                                            Bibliografia
                                        </span>
                                    )}
                                </div>

                                {/* Gestão das coleções */}
                                <div className="flex flex-col gap-1 mt-3">
                                    <button
                                        type="button"
                                        disabled={savingItemId === item.id}
                                        onClick={() =>
                                            handleToggleCollection(item, "favorite")
                                        }
                                        className="text-xs text-left text-gray-500 hover:text-black disabled:opacity-50"
                                    >
                                        {item.is_favorite
                                            ? "− Retirar dos favoritos"
                                            : "+ Adicionar aos favoritos"}
                                    </button>

                                    <button
                                        type="button"
                                        disabled={savingItemId === item.id}
                                        onClick={() =>
                                            handleToggleCollection(item, "bibliography")
                                        }
                                        className="text-xs text-left text-gray-500 hover:text-black disabled:opacity-50"
                                    >
                                        {item.is_bibliography
                                            ? "− Retirar da bibliografia"
                                            : "+ Adicionar à bibliografia"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* PESQUISA DE REFERÊNCIAS */}
            {activeSection === "bibliografia" && (
                <section className="border-t border-gray-200 pt-8 space-y-6">

                    <div>
                        <h2 className="text-xl font-semibold">
                            Adicionar referência
                        </h2>

                        <p className="text-sm text-gray-400 mt-2">
                            Pesquisa livros e referências para guardar na tua biblioteca.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSearchReference}
                        className="flex flex-col sm:flex-row gap-3 max-w-2xl"
                    >
                        <input
                            id="reference-search"
                            type="text"
                            value={referenceQuery}
                            onChange={(event) =>
                                setReferenceQuery(event.target.value)
                            }
                            placeholder="Título, ISBN ou link..."
                            className="flex-1 min-w-0 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400"
                        />

                        <button
                            type="submit"
                            disabled={searchingReferences}
                            className="px-6 py-3 bg-black text-white rounded-lg text-sm hover:bg-gray-800 transition-colors disabled:opacity-50"
                        >
                            {searchingReferences ? "A pesquisar..." : "Pesquisar"}
                        </button>
                    </form>

                    <p className="text-xs text-gray-400">
                        Pesquisa através da Google Books.
                    </p>

                    {referenceError && (
                        <p className="text-sm text-red-600" role="alert">
                            {referenceError}
                        </p>
                    )}

                    {saveMessage && (
                        <p className="text-sm text-green-700" role="status">
                            {saveMessage}
                        </p>
                    )}

                    {/* Resultados */}
                    {referenceResults.length > 0 && !selectedReference && (
                        <div className="space-y-5 max-w-3xl">
                            <h3 className="font-medium">
                                Resultados da pesquisa
                            </h3>

                            {referenceResults.map((book) => (
                                <article
                                    key={book.id}
                                    className="flex gap-4 p-4 border border-gray-200 rounded-xl"
                                >
                                    <div className="w-16 h-24 shrink-0 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                                        {book.thumbnail && (
                                            <img
                                                src={book.thumbnail}
                                                alt={`Capa de ${book.title}`}
                                                className="w-full h-full object-contain"
                                            />
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-sm">
                                            {book.title}
                                        </h4>

                                        <p className="text-xs text-gray-500 mt-1">
                                            {book.authors?.join(", ") || "Autor desconhecido"}
                                        </p>

                                        <p className="text-xs text-gray-400 mt-1">
                                            {book.publishedDate || "Data não disponível"}
                                        </p>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSelectReference(book)
                                            }
                                            disabled={loadingReferenceDetails}
                                            className="mt-3 text-sm font-medium underline underline-offset-4 hover:text-gray-500 disabled:opacity-50"
                                        >
                                            Consultar referência
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {loadingReferenceDetails && (
                        <p className="text-sm text-gray-500">
                            A carregar dados da referência...
                        </p>
                    )}

                    {/* Pré-visualização e confirmação */}
                    {selectedReference && (
                        <div className="max-w-2xl border border-gray-200 rounded-xl p-6 space-y-5">

                            <div className="flex justify-between items-center">
                                <h3 className="font-semibold">
                                    Confirmar referência
                                </h3>

                                <button
                                    type="button"
                                    onClick={() => setSelectedReference(null)}
                                    className="text-sm text-gray-500 hover:text-black"
                                >
                                    Voltar
                                </button>
                            </div>

                            <div className="flex gap-5">
                                {selectedReference.thumbnail && (
                                    <img
                                        src={selectedReference.thumbnail}
                                        alt={`Capa de ${selectedReference.title}`}
                                        className="w-24 h-36 object-contain bg-gray-100 rounded"
                                    />
                                )}

                                <div className="space-y-2 min-w-0">
                                    <h4 className="font-semibold">
                                        {selectedReference.title}
                                    </h4>

                                    {selectedReference.subtitle && (
                                        <p className="text-sm text-gray-600">
                                            {selectedReference.subtitle}
                                        </p>
                                    )}

                                    <p className="text-sm text-gray-500">
                                        {selectedReference.authors?.join(", ") || "Autor desconhecido"}
                                    </p>

                                    <p className="text-xs text-gray-400">
                                        {selectedReference.publisher}
                                        {selectedReference.publishedDate
                                            ? ` · ${selectedReference.publishedDate}`
                                            : ""}
                                    </p>

                                    {selectedReference.isbn && (
                                        <p className="text-xs text-gray-400">
                                            ISBN: {selectedReference.isbn}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h5 className="text-sm font-medium mb-2">
                                    Descrição
                                </h5>

                                <p className="text-sm text-gray-500 leading-relaxed">
                                    {selectedReference.description}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleSaveReference}
                                disabled={savingReference}
                                className="w-full sm:w-auto px-6 py-3 bg-black text-white rounded-lg text-sm hover:bg-gray-800 transition-colors disabled:opacity-50"
                            >
                                {savingReference
                                    ? "A guardar..."
                                    : "Guardar na bibliografia"}
                            </button>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default PerfilCMS;
