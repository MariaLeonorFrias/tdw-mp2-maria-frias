import React, { useState } from "react";

function BookCard({
  book,
  onClick,
  isFavorite = false,
  onToggleFavorite,
  favoriteLoading = false,
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="lh-book-card">
      <div className="lh-book-cover-wrapper">
        <button
          type="button"
          onClick={() => onClick(book)}
          className="lh-book-cover-button"
          aria-label={`Ver detalhes de ${book.title}`}
        >
          <div className="lh-book-cover">
            {book.thumbnail && !imageError ? (
              <img
                src={book.thumbnail}
                alt={`Capa de ${book.title}`}
                loading="lazy"
                decoding="async"
                onError={() => setImageError(true)}
                className="lh-book-image"
              />
            ) : (
              <div className="lh-book-no-cover">
                <span>Sem capa disponível</span>
                <strong>{book.title}</strong>
              </div>
            )}
          </div>
        </button>

        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(book)}
            disabled={favoriteLoading}
            aria-label={
              isFavorite
                ? `Remover ${book.title} dos favoritos`
                : `Adicionar ${book.title} aos favoritos`
            }
            aria-pressed={isFavorite}
            className={`lh-favorite-button ${isFavorite ? "is-favorite" : ""}`}
          >
            {favoriteLoading ? (
              <span className="lh-spinner" />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill={isFavorite ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="1.7"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"
                />
              </svg>
            )}
          </button>
        )}
      </div>

      <button type="button" onClick={() => onClick(book)} className="lh-book-info">
        <h3 className="lh-book-title">{book.title}</h3>

        <p className="lh-book-author">{book.authors?.join(", ") || "Autor desconhecido"}</p>

        <p className="lh-book-date">{book.publishedDate || "Data não disponível"}</p>
      </button>
    </article>
  );
}

export default BookCard;
