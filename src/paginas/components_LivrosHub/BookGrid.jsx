
import React from "react";
import BookCard from "./BookCard";

function BookGrid({
                      books,
                      loading,
                      error,
                      onBookClick,
                      favoriteIds = [],
                      onToggleFavorite,
                      favoriteLoadingIds = [],
                  }) {
    if (loading) {
        return (
            <div className="py-16 text-center" role="status">
                <p className="text-sm text-gray-500">A carregar livros...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-16 text-center">
                <p className="text-sm text-red-600">{error}</p>
            </div>
        );
    }

    if (!books.length) {
        return (
            <div className="py-16 text-center">
                <p className="text-gray-500 text-sm">
                    Não foram encontrados livros para esta pesquisa.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-10">
            {books.map((book) => (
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
    );
}

export default BookGrid;
