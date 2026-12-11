import React from "react";

function BookSearch({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  categories = [],
  loading,
}) {
  return (
    <section className="lh-search">
      {/* Campo de pesquisa */}
      <div className="lh-search-field">
        <svg
          className="lh-search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>

        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Pesquisar livros, autores ou temas..."
          aria-label="Pesquisar livros por título, autor ou tema"
        />

        {loading && (
          <span className="lh-search-loading" aria-live="polite">
            A pesquisar
          </span>
        )}
      </div>

      {/* Filtros de categoria */}
      <div className="lh-category-list" aria-label="Filtrar livros por categoria">
        <button
          type="button"
          className={`lh-category-button ${!category ? "is-active" : ""}`}
          onClick={() => onCategoryChange("")}
          aria-pressed={!category}
        >
          Todas
        </button>

        {categories.map((item) => (
          <button
            type="button"
            key={item}
            className={`lh-category-button ${category === item ? "is-active" : ""}`}
            onClick={() => onCategoryChange(item)}
            aria-pressed={category === item}
          >
            {item}
          </button>
        ))}
      </div>
    </section>
  );
}

export default BookSearch;
