
import React, { useState } from "react";

function BookCard({ book, onClick }) {
    const [imageError, setImageError] = useState(false);

    // Não apresenta cartões sem capa ou com imagem que falhou.
    if (!book.thumbnail || imageError) {
        return null;
    }

    return (
        <button
            type="button"
            onClick={() => onClick(book)}
            className="group text-left w-full"
        >
            <div className="bg-gray-100 rounded-xl overflow-hidden aspect-[3/4] flex items-center justify-center mb-4">
                <img
                    src={book.thumbnail}
                    alt={`Capa de ${book.title}`}
                    loading="lazy"
                    decoding="async"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
            </div>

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
    );
}

export default BookCard;
