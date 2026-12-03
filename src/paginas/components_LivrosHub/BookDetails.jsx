
import React from "react";
import BookRecommendations from "./BookRecommendations";

function BookDetails({
                         book,
                         onBack,
                         recommendations,
                         loadingRecommendations,
                         onBookClick,
                         onViewMore,
                     }) {
    if (!book) return null;

    const metadata = [
        { label: "Editora", value: book.publisher },
        { label: "Publicação", value: book.publishedDate },
        {
            label: "Páginas",
            value: book.pageCount ? `${book.pageCount} páginas` : "Não disponível",
        },
        { label: "Idioma", value: book.language || "Não disponível" },
    ];

    return (
        <div className="max-w-6xl mx-auto">
            {/* Voltar */}
            <button
                type="button"
                onClick={onBack}
                className="text-sm text-gray-500 hover:text-black transition-colors mb-10"
            >
                ← Voltar aos livros
            </button>

            {/* Informação principal */}
            <section className="grid grid-cols-1 md:grid-cols-[minmax(220px,34%)_1fr] gap-8 md:gap-14 items-start">
                {/* Capa */}
                <div className="flex justify-center md:justify-start">
                    <div className="w-full max-w-[300px] aspect-[3/4] bg-gray-50 flex items-center justify-center overflow-hidden">
                        {book.thumbnail ? (
                            <img
                                src={book.thumbnail}
                                alt={`Capa de ${book.title}`}
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <p className="text-sm text-gray-400">
                                Capa indisponível
                            </p>
                        )}
                    </div>
                </div>

                {/* Informação editorial */}
                <div className="pt-1">
                    <p className="text-xs uppercase tracking-widest text-gray-400 mb-5">Livro
                    </p>

                    <h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-tight">
                        {book.title}
                    </h1>

                    <p className="text-sm text-gray-500 mt-4">
                        {book.authors.join(", ")}
                    </p>

                    {book.categories?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-5">
                            {book.categories.map((category) => (
                                <span
                                    key={category}
                                    className="text-xs text-gray-500 border border-gray-200 rounded-full px-3 py-1.5"
                                >
                  {category}
                </span>
                            ))}
                        </div>
                    )}

                    <div className="mt-9">
                        <h2 className="text-sm font-semibold mb-3">
                            Sobre o livro
                        </h2>

                        <p className="text-sm text-gray-600 leading-7 whitespace-pre-line">
                            {book.description}
                        </p>
                    </div>

                    {book.infoLink && (
                        <a
                            href={book.infoLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 mt-8 bg-black text-white rounded-lg px-5 py-3 text-sm hover:bg-gray-800 transition-colors"
                        >
                            Consultar na Google Books
                            <span aria-hidden="true">↗</span>
                        </a>
                    )}
                </div>
            </section>

            {/* Informação bibliográfica */}
            <section className="mt-14 border-t border-gray-200 pt-8">
                <h2 className="text-lg font-semibold mb-6">
                    Informação bibliográfica
                </h2>

                <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-7">
                    {metadata.map((item) => (
                        <div key={item.label}>
                            <dt className="text-xs text-gray-400 mb-2">
                                {item.label}
                            </dt>
                            <dd className="text-sm text-gray-800 leading-relaxed">
                                {item.value}
                            </dd>
                        </div>
                    ))}
                </dl>
            </section>

            {/* Recomendações */}
            <BookRecommendations
                books={recommendations}
                loading={loadingRecommendations}
                onBookClick={onBookClick}
                onViewMore={onViewMore}
            />
        </div>
    );
}

export default BookDetails;
