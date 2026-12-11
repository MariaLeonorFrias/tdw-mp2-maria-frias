import React from "react";
import BookCard from "./BookCard";

function BookSkeleton() {
  return (
    <div className="lh-skeleton" aria-hidden="true">
      <div className="lh-skeleton-cover" />
      <div className="lh-skeleton-line" />
      <div className="lh-skeleton-line short" />
      <div className="lh-skeleton-line tiny" />
    </div>
  );
}

function BookGrid({
  books = [],
  loading,
  error,
  onBookClick,
  onRetry,
  favoriteIds = [],
  onToggleFavorite,
  favoriteLoadingIds = [],
}) {
  if (loading && !books.length) {
    return (
      <div className="lh-book-grid" aria-label="A carregar livros" aria-busy="true">
        {Array.from({ length: 10 }).map((_, index) => (
          <BookSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error && !books.length) {
    return (
      <div className="lh-empty-state" role="alert">
        <span className="lh-empty-symbol">!</span>

        <h3>Não foi possível carregar os livros</h3>

        <p>{error}</p>

        {onRetry && (
          <button type="button" onClick={onRetry} className="lh-retry-button">
            Tentar novamente
          </button>
        )}
      </div>
    );
  }

  if (!books.length) {
    return (
      <div className="lh-empty-state">
        <span className="lh-empty-symbol">⌕</span>

        <h3>Não encontrámos livros</h3>

        <p>
          Experimenta pesquisar por outro título, autor ou tema. Também podes experimentar uma
          categoria diferente.
        </p>
      </div>
    );
  }

  return (
    <div className="lh-grid-wrapper">
      {loading && (
        <div className="lh-updating" role="status" aria-live="polite">
          <span className="lh-spinner" />A atualizar resultados
        </div>
      )}

      <div className="lh-book-grid" aria-busy={loading}>
        {books.map((book, index) => (
          <BookCard
            key={book.id}
            book={book}
            onClick={onBookClick}
            isFavorite={favoriteIds.includes(book.id)}
            onToggleFavorite={onToggleFavorite}
            favoriteLoading={favoriteLoadingIds.includes(book.id)}
          />
        ))}
      </div>

      {error && books.length > 0 && (
        <div className="lh-inline-error" role="alert">
          <span>{error}</span>

          {onRetry && (
            <button type="button" onClick={onRetry}>
              Tentar novamente
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default BookGrid;
