import React, { useCallback, useEffect, useRef, useState } from "react";

import { useSearchParams } from "react-router-dom";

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

import "./Livroshub.css";

function LivrosHub() {
  const [searchParams, setSearchParams] = useSearchParams();

  // -------------------------------------------------------------------------
  // Estado inicial recuperado do URL
  // -------------------------------------------------------------------------

  const initialQuery = searchParams.get("q") || "";
  const initialCategory = searchParams.get("category") || "";

  const [activeSection, setActiveSection] = useState(
    initialQuery || initialCategory ? "explorar" : "novidades"
  );

  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);

  // -------------------------------------------------------------------------
  // Estado dos livros e paginação
  // -------------------------------------------------------------------------

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [hasMore, setHasMore] = useState(false);
  const [nextStartIndex, setNextStartIndex] = useState(0);

  const [error, setError] = useState("");

  // -------------------------------------------------------------------------
  // Referências para controlar pedidos e prefetching
  // -------------------------------------------------------------------------

  const sentinelRef = useRef(null);
  const loadingMoreRef = useRef(false);

  const requestIdRef = useRef(0);
  const searchOptionsRef = useRef({});

  // Reserva da próxima página carregada antecipadamente
  const prefetchedPageRef = useRef(null);

  // -------------------------------------------------------------------------
  // Estado dos detalhes do livro
  // -------------------------------------------------------------------------

  const [selectedBook, setSelectedBook] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // -------------------------------------------------------------------------
  // Estado das recomendações
  // -------------------------------------------------------------------------

  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  const [recommendationQuery, setRecommendationQuery] = useState("");

  // -------------------------------------------------------------------------
  // Biblioteca pessoal
  // -------------------------------------------------------------------------

  const [libraryItems, setLibraryItems] = useState([]);

  const [favoriteLoadingIds, setFavoriteLoadingIds] = useState([]);
  const [favoriteError, setFavoriteError] = useState("");

  const favoriteIds = libraryItems
    .filter((item) => item.is_favorite)
    .map((item) => item.google_book_id)
    .filter(Boolean);

  // -------------------------------------------------------------------------
  // Valores atuais do URL
  // -------------------------------------------------------------------------

  const urlQuery = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category") || "";

  // -------------------------------------------------------------------------
  // PREFETCHING
  // Preparar antecipadamente a próxima página
  // -------------------------------------------------------------------------

  const prefetchNextPage = useCallback((startIndex, requestId) => {
    if (!startIndex || requestId !== requestIdRef.current) {
      return;
    }

    // Evitar pedidos repetidos para a mesma página.
    if (
      prefetchedPageRef.current?.startIndex === startIndex &&
      prefetchedPageRef.current?.requestId === requestId
    ) {
      return;
    }

    const options = {
      ...searchOptionsRef.current,
      startIndex,
    };

    const promise = searchBooks(options)
      .then((result) => ({ result }))
      .catch((error) => ({ error }));

    prefetchedPageRef.current = {
      startIndex,
      requestId,
      promise,
    };
  }, []);

  // -------------------------------------------------------------------------
  // Carregar primeira página de livros
  // -------------------------------------------------------------------------

  const loadBooks = useCallback(
    async (searchOptions = {}) => {
      const currentRequestId = ++requestIdRef.current;

      const options = {
        ...searchOptions,
        startIndex: 0,
      };

      searchOptionsRef.current = options;

      // Limpar reservas e pedidos da pesquisa anterior.
      prefetchedPageRef.current = null;

      setLoading(true);
      setLoadingMore(false);

      loadingMoreRef.current = false;

      setError("");
      setHasMore(false);
      setNextStartIndex(0);

      setBooks([]);
      setSelectedBook(null);

      try {
        const result = await searchBooks(options);

        // Ignorar respostas de pesquisas anteriores.
        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        setBooks(result.books || []);

        const nextIndex = result.nextStartIndex ?? 0;

        setNextStartIndex(nextIndex);
        setHasMore(Boolean(result.hasMore));

        // Preparar a próxima página em segundo plano.
        if (result.hasMore && nextIndex > 0) {
          prefetchNextPage(nextIndex, currentRequestId);
        }
      } catch (err) {
        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        setError(err.message || "Ocorreu um erro ao carregar os livros.");

        setBooks([]);
      } finally {
        if (currentRequestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [prefetchNextPage]
  );

  // -------------------------------------------------------------------------
  // Carregar páginas seguintes usando a reserva antecipada
  // -------------------------------------------------------------------------

  const loadMoreBooks = useCallback(async () => {
    if (loading || loadingMoreRef.current || !hasMore || !nextStartIndex) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMore(true);

    const currentRequestId = requestIdRef.current;
    const currentStartIndex = nextStartIndex;

    try {
      let result;

      const cachedPage = prefetchedPageRef.current;

      // Verificar se a próxima página já foi preparada.
      if (
        cachedPage &&
        cachedPage.startIndex === currentStartIndex &&
        cachedPage.requestId === currentRequestId
      ) {
        const cachedResponse = await cachedPage.promise;

        if (cachedResponse.error) {
          // Se o pedido antecipado falhou, tentar novamente.
          result = await searchBooks({
            ...searchOptionsRef.current,
            startIndex: currentStartIndex,
          });
        } else {
          result = cachedResponse.result;
        }
      } else {
        // Sem reserva disponível, pedir normalmente.
        result = await searchBooks({
          ...searchOptionsRef.current,
          startIndex: currentStartIndex,
        });
      }

      // Ignorar respostas de pesquisas anteriores.
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      // Limpar a reserva consumida.
      prefetchedPageRef.current = null;

      // Acrescentar apenas livros que ainda não existem.
      setBooks((currentBooks) => {
        const existingIds = new Set(currentBooks.map((book) => book.id));

        const newBooks = (result.books || []).filter((book) => !existingIds.has(book.id));

        return [...currentBooks, ...newBooks];
      });

      const nextIndex = result.nextStartIndex ?? 0;

      setNextStartIndex(nextIndex);
      setHasMore(Boolean(result.hasMore));

      // Preparar antecipadamente a página seguinte.
      if (result.hasMore && nextIndex > 0) {
        prefetchNextPage(nextIndex, currentRequestId);
      }
    } catch (err) {
      if (currentRequestId === requestIdRef.current) {
        console.error("Erro ao carregar mais livros:", err);

        setError(err.message || "Não foi possível carregar mais livros.");
      }
    } finally {
      if (currentRequestId === requestIdRef.current) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [loading, hasMore, nextStartIndex, prefetchNextPage]);

  // -------------------------------------------------------------------------
  // IntersectionObserver
  // Detetar quando o utilizador se aproxima do fim da galeria
  // -------------------------------------------------------------------------

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasMore || loading || loadingMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMoreBooks();
        }
      },
      {
        root: null,
        rootMargin: "700px",
        threshold: 0,
      }
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, loadingMore, loadMoreBooks]);

  // -------------------------------------------------------------------------
  // Carregar biblioteca pessoal
  // -------------------------------------------------------------------------

  const loadLibrary = useCallback(async () => {
    try {
      const items = await getUserLibrary();
      setLibraryItems(items);
    } catch (err) {
      console.error("Erro ao carregar a biblioteca:", err);

      setFavoriteError(err.message || "Não foi possível carregar os favoritos.");
    }
  }, []);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  // -------------------------------------------------------------------------
  // Sincronizar filtros com o URL
  // -------------------------------------------------------------------------

  useEffect(() => {
    setQuery(urlQuery);
    setCategory(urlCategory);

    if (urlQuery || urlCategory) {
      setActiveSection("explorar");
    }
  }, [urlQuery, urlCategory]);

  // -------------------------------------------------------------------------
  // Pesquisa automática com debounce
  // -------------------------------------------------------------------------

  useEffect(() => {
    const searchOptions =
      activeSection === "novidades" && !urlQuery && !urlCategory
        ? {
            query: "design",
            orderBy: "newest",
            maxResults: 12,
          }
        : {
            query: urlQuery || "design",
            category: urlCategory,
            orderBy: "relevance",
            maxResults: 20,
          };

    const timeoutId = setTimeout(() => {
      loadBooks(searchOptions);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [urlQuery, urlCategory, activeSection, loadBooks]);

  // -------------------------------------------------------------------------
  // Atualizar URL sem perder outros parâmetros
  // -------------------------------------------------------------------------

  const updateUrl = (newQuery, newCategory) => {
    const nextParams = new URLSearchParams(searchParams);

    if (newQuery.trim()) {
      nextParams.set("q", newQuery);
    } else {
      nextParams.delete("q");
    }

    if (newCategory) {
      nextParams.set("category", newCategory);
    } else {
      nextParams.delete("category");
    }

    setSearchParams(nextParams, { replace: true });
  };

  // -------------------------------------------------------------------------
  // Alterar texto de pesquisa
  // -------------------------------------------------------------------------

  const handleQueryChange = (newQuery) => {
    setQuery(newQuery);
    setActiveSection("explorar");

    updateUrl(newQuery, category);
  };

  // -------------------------------------------------------------------------
  // Alterar categoria
  // -------------------------------------------------------------------------

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setActiveSection("explorar");

    updateUrl(query, newCategory);
  };

  // -------------------------------------------------------------------------
  // Alternar entre Novidades e Explorar
  // -------------------------------------------------------------------------

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setSelectedBook(null);

    setRecommendations([]);
    setQuery("");
    setCategory("");

    setSearchParams({}, { replace: true });
  };

  // -------------------------------------------------------------------------
  // Adicionar ou remover favoritos
  // -------------------------------------------------------------------------

  const handleToggleFavorite = async (book) => {
    if (!book?.id) return;

    setFavoriteError("");
    setFavoriteLoadingIds((current) => [...current, book.id]);

    try {
      const existingItem = libraryItems.find((item) => item.google_book_id === book.id);

      if (existingItem) {
        const nextFavorite = !existingItem.is_favorite;

        const updatedItem = await updateBookCollections(existingItem.id, {
          isFavorite: nextFavorite,
        });

        // Se o livro foi eliminado do Supabase,
        // também o removemos do estado local.
        if (updatedItem === true) {
          setLibraryItems((current) => current.filter((item) => item.id !== existingItem.id));
        } else {
          setLibraryItems((current) =>
            current.map((item) => (item.id === updatedItem.id ? updatedItem : item))
          );
        }
      } else {
        const savedItem = await saveBookToLibrary(book, {
          isFavorite: true,
        });

        setLibraryItems((current) => [...current, savedItem]);
      }
    } catch (err) {
      console.error("Erro ao atualizar favoritos:", err);
      setFavoriteError(err.message || "Não foi possível atualizar os favoritos.");
    } finally {
      setFavoriteLoadingIds((current) => current.filter((id) => id !== book.id));
    }
  };

  // -------------------------------------------------------------------------
  // Abrir detalhe de um livro
  // -------------------------------------------------------------------------

  const handleBookClick = async (book) => {
    setLoadingDetails(true);
    setError("");

    setRecommendations([]);
    setRecommendationQuery("");

    try {
      const details = await getBookById(book.id);

      setSelectedBook(details);

      const relatedQuery = details.categories?.[0] || details.authors?.[0] || "design";

      setRecommendationQuery(relatedQuery);
      setLoadingRecommendations(true);

      try {
        const result = await searchBooks({
          query: relatedQuery,
          maxResults: 7,
          orderBy: "relevance",
        });

        setRecommendations(result.books.filter((item) => item.id !== details.id).slice(0, 6));
      } catch (recommendationError) {
        console.error("Não foi possível carregar as recomendações:", recommendationError);
      } finally {
        setLoadingRecommendations(false);
      }
    } catch (err) {
      setError(err.message || "Não foi possível abrir o livro.");
    } finally {
      setLoadingDetails(false);
    }
  };

  // -------------------------------------------------------------------------
  // Ver mais livros relacionados
  // -------------------------------------------------------------------------

  const handleViewMore = () => {
    setSelectedBook(null);
    setRecommendations([]);

    setActiveSection("explorar");
    setCategory("");
    setQuery(recommendationQuery);

    updateUrl(recommendationQuery, "");
  };

  // -------------------------------------------------------------------------
  // Tentar novamente
  // -------------------------------------------------------------------------

  const handleRetry = () => {
    loadBooks(searchOptionsRef.current);
  };

  // -------------------------------------------------------------------------
  // Página de detalhe
  // -------------------------------------------------------------------------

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

  // -------------------------------------------------------------------------
  // Renderização principal
  // -------------------------------------------------------------------------

  return (
    <div className="learningHub space-y-10">
      {/* Cabeçalho */}
      <header>
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">Learning Hub</h1>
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

      {/* Pesquisa e filtros */}
      <BookSearch
        query={query}
        onQueryChange={handleQueryChange}
        category={category}
        onCategoryChange={handleCategoryChange}
        categories={BOOK_CATEGORIES}
        loading={loading}
      />

      {/* Erros dos favoritos */}
      {favoriteError && (
        <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm" role="alert">
          {favoriteError}
        </div>
      )}

      {/* Resultados */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">
            {activeSection === "novidades" ? "Novidades" : "Explorar livros"}
          </h2>
        </div>

        <BookGrid
          books={books}
          loading={loading || loadingDetails}
          error={error}
          onBookClick={handleBookClick}
          onRetry={handleRetry}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          favoriteLoadingIds={favoriteLoadingIds}
        />

        {/* Ponto invisível que ativa o carregamento infinito */}
        {!loading && books.length > 0 && hasMore && (
          <div ref={sentinelRef} className="lh-infinite-sentinel" aria-hidden="true" />
        )}
      </section>
    </div>
  );
}

export default LivrosHub;
