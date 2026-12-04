
import React, { useCallback, useEffect, useState } from "react";

import {
    searchBooks,
    getBookById,
    getUserLibrary,
    saveBookToLibrary,
    updateBookCollections,
    BOOK_CATEGORIES,
} from "../../supabase/services/livrosService";

import BookSearch from "../components_LivrosHub/BookSearch";
import BookGrid from "../components_LivrosHub/BookGrid";
import BookDetails from "../components_LivrosHub/BookDetails";

function LivrosHub() {
    const [activeSection, setActiveSection] = useState("novidades");

    const [query, setQuery] = useState("");
    const [category, setCategory] = useState("");

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedBook, setSelectedBook] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    const [recommendations, setRecommendations] = useState([]);
    const [loadingRecommendations, setLoadingRecommendations] =
        useState(false);
    const [recommendationQuery, setRecommendationQuery] = useState("");

    // Biblioteca pessoal
    const [libraryItems, setLibraryItems] = useState([]);
    const [favoriteLoadingIds, setFavoriteLoadingIds] = useState([]);
    const [favoriteError, setFavoriteError] = useState("");

    const favoriteIds = libraryItems
        .filter((item) => item.is_favorite)
        .map((item) => item.google_book_id)
        .filter(Boolean);

    // Carregar livros da Google Books
    const loadBooks = useCallback(async (searchOptions = {}) => {
        setLoading(true);
        setError("");
        setSelectedBook(null);

        try {
            const result = await searchBooks(searchOptions);
            setBooks(result.books);
        } catch (err) {
            setError(err.message || "Ocorreu um erro ao carregar os livros.");
            setBooks([]);
        } finally {
            setLoading(false);
        }
    }, []);

    // Carregar biblioteca pessoal do utilizador
    const loadLibrary = useCallback(async () => {
        try {
            const items = await getUserLibrary();
            setLibraryItems(items);
        } catch (err) {
            console.error("Erro ao carregar a biblioteca:", err);
            setFavoriteError(
                err.message || "Não foi possível carregar os favoritos."
            );
        }
    }, []);

    useEffect(() => {
        loadBooks({
            query: "design",
            orderBy: "newest",
            maxResults: 12,
        });

        loadLibrary();
    }, [loadBooks, loadLibrary]);

    // Adicionar ou remover favoritos
    const handleToggleFavorite = async (book) => {
        if (!book?.id) return;

        setFavoriteError("");

        setFavoriteLoadingIds((current) =>
            [...current, book.id]
        );

        try {
            const existingItem = libraryItems.find(
                (item) => item.google_book_id === book.id
            );

            if (existingItem) {
                const updatedItem = await updateBookCollections(
                    existingItem.id,
                    {
                        isFavorite: !existingItem.is_favorite,
                    }
                );

                setLibraryItems((current) =>
                    current.map((item) =>
                        item.id === updatedItem.id ? updatedItem : item
                    )
                );
            } else {
                const savedItem = await saveBookToLibrary(book, {
                    isFavorite: true,
                });

                setLibraryItems((current) => [
                    ...current,
                    savedItem,
                ]);
            }
        } catch (err) {
            console.error("Erro ao atualizar favoritos:", err);

            setFavoriteError(
                err.message || "Não foi possível atualizar os favoritos."
            );
        } finally {
            setFavoriteLoadingIds((current) =>
                current.filter((id) => id !== book.id)
            );
        }
    };

    const handleSearch = () => {
        setActiveSection("explorar");

        loadBooks({
            query,
            category,
            orderBy: "relevance",
            maxResults: 20,
        });
    };

    const handleCategoryChange = (newCategory) => {
        setCategory(newCategory);
        setActiveSection("explorar");

        loadBooks({
            query,
            category: newCategory,
            orderBy: "relevance",
            maxResults: 20,
        });
    };

    const handleSectionChange = (section) => {
        setActiveSection(section);
        setSelectedBook(null);
        setRecommendations([]);
        setQuery("");
        setCategory("");

        if (section === "novidades") {
            loadBooks({
                query: "design",
                orderBy: "newest",
                maxResults: 12,
            });
        } else {
            loadBooks({
                query: "design",
                maxResults: 20,
            });
        }
    };

    const handleBookClick = async (book) => {
        setLoadingDetails(true);
        setError("");
        setRecommendations([]);
        setRecommendationQuery("");

        try {
            const details = await getBookById(book.id);

            setSelectedBook(details);

            const relatedQuery =
                details.categories?.[0] ||
                details.authors?.[0] ||
                "design";

            setRecommendationQuery(relatedQuery);
            setLoadingRecommendations(true);

            try {
                const result = await searchBooks({
                    query: relatedQuery,
                    maxResults: 7,
                    orderBy: "relevance",
                });

                setRecommendations(
                    result.books
                        .filter((item) => item.id !== details.id)
                        .slice(0, 6)
                );
            } catch (recommendationError) {
                console.error(
                    "Não foi possível carregar as recomendações:",
                    recommendationError
                );
            } finally {
                setLoadingRecommendations(false);
            }
        } catch (err) {
            setError(err.message || "Não foi possível abrir o livro.");
        } finally {
            setLoadingDetails(false);
        }
    };

    const handleViewMore = () => {
        setSelectedBook(null);
        setRecommendations([]);
        setActiveSection("explorar");
        setCategory("");
        setQuery(recommendationQuery);

        loadBooks({
            query: recommendationQuery || "design",
            maxResults: 20,
            orderBy: "relevance",
        });
    };

    if (selectedBook) {
        return (
            <BookDetails
                book={selectedBook}
                onBack={() => setSelectedBook(null)}
                recommendations={recommendations}
                loadingRecommendations={loadingRecommendations}
                onBookClick={handleBookClick}
                onViewMore={handleViewMore}
            />
        );
    }

    return (
        <div className="space-y-10">
            {/* Cabeçalho */}
            <header>
                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
                    Learning Hub
                </h1>
            </header>

            {/* Navegação */}
            <nav className="flex gap-8 border-b border-gray-200">
                <button
                    type="button"
                    onClick={() => handleSectionChange("novidades")}
                    className={`pb-4 text-sm transition-colors ${
                        activeSection === "novidades"
                            ? "border-b-2 border-black text-black font-medium"
                            : "text-gray-400 hover:text-black"
                    }`}
                >
                    Novidades
                </button>

                <button
                    type="button"
                    onClick={() => handleSectionChange("explorar")}
                    className={`pb-4 text-sm transition-colors ${
                        activeSection === "explorar"
                            ? "border-b-2 border-black text-black font-medium"
                            : "text-gray-400 hover:text-black"
                    }`}
                >
                    Explorar
                </button>
            </nav>

            {/* Pesquisa */}
            <BookSearch
                query={query}
                onQueryChange={setQuery}
                category={category}
                onCategoryChange={handleCategoryChange}
                categories={BOOK_CATEGORIES}
                onSearch={handleSearch}
                loading={loading}
            />

            {/* Mensagem de erro dos favoritos */}
            {favoriteError && (
                <div
                    className="p-3 rounded-lg bg-red-50 text-red-600 text-sm"
                    role="alert"
                >
                    {favoriteError}
                </div>
            )}

            {/* Resultados */}
            <section>
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-semibold">
                            {activeSection === "novidades"
                                ? "Novidades"
                                : "Explorar livros"}
                        </h2>

                        <p className="text-xs text-gray-400 mt-1">
                            {loading
                                ? "A carregar..."
                                : `${books.length} livros apresentados`}
                        </p>
                    </div>
                </div>

                <BookGrid
                    books={books}
                    loading={loading || loadingDetails}
                    error={error}
                    onBookClick={handleBookClick}
                    favoriteIds={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                    favoriteLoadingIds={favoriteLoadingIds}
                />
            </section>
        </div>
    );
}

export default LivrosHub;
