
import React from "react";
import BookCard from "./BookCard";

function BookRecommendations({
                                 books,
                                 loading,
                                 onBookClick,
                                 onViewMore,
                             }) {
    if (loading) {
        return (
            <section className="mt-16 border-t border-gray-200 pt-10">
                <h2 className="text-xl font-semibold mb-6">
                    Poderás também gostar
                </h2>
                <p className="text-sm text-gray-400">
                    A procurar outras sugestões...
                </p>
            </section>
        );
    }

    if (!books.length) return null;

    return (
        <section className="mt-20 border-t border-gray-200 pt-10">
            <div className="flex items-center justify-between gap-4 mb-7">
                <div>
                    <p className="text-xs uppercase tracking-widest text-gray-400 mb-2">
                        Continua a descobrir
                    </p>
                    <h2 className="text-xl md:text-2xl font-semibold tracking-tight">
                        Poderás também gostar
                    </h2>
                </div>

                <button
                    type="button"
                    onClick={onViewMore}
                    className="shrink-0 text-sm text-gray-500 hover:text-black transition-colors underline underline-offset-4"
                >
                    Ver mais
                </button>
            </div>

            <div className="flex gap-5 overflow-x-auto pb-5 scroll-smooth">
                {books.map((book) => (
                    <div
                        key={book.id}
                        className="w-36 sm:w-40 shrink-0"
                    >
                        <BookCard
                            book={book}
                            onClick={onBookClick}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}

export default BookRecommendations;
