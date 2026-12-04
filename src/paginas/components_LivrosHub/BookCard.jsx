
import React, { useState } from "react";

function BookCard({
                      book,
                      onClick,
                      isFavorite = false,
                      onToggleFavorite,
                      favoriteLoading = false,
                  }) {
    const [imageError, setImageError] = useState(false);

    if (!book.thumbnail || imageError) {
        return null;
    }

    return (
        <div className="group text-left w-full">
            <div className="relative">
                <button
                    type="button"
                    onClick={() => onClick(book)}
                    className="block w-full text-left"
                    aria-label={`Ver detalhes de ${book.title}`}
                >
                    <div className="bg-gray-100 rounded-xl overflow-hidden aspect-[3/4] flex items-center justify-center">
                        <img
                            src={book.thumbnail}
                            alt={`Capa de ${book.title}`}
                            loading="lazy"
                            decoding="async"
                            onError={() => setImageError(true)}
                            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                        />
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
                        className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-all ${
                            isFavorite
                                ? "bg-white text-red-500"
                                : "bg-white/90 text-gray-500 hover:text-red-500"
                        } disabled:opacity-50`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill={isFavorite ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="w-5 h-5"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"
                            />
                        </svg>
                    </button>
                )}
            </div>

            <button
                type="button"
                onClick={() => onClick(book)}
                className="text-left w-full mt-4"
            >
                <h3 className="font-medium text-sm leading-snug line-clamp-2 group-hover:underline">
                    {book.title}
                </h3>

                <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                    {book.authors?.join(", ")}
                </p>

                <p className="text-xs text-gray-400 mt-2">
                    {book.publishedDate || "Data não disponível"}
                </p>
            </button>
        </div>
    );
}

export default BookCard;
