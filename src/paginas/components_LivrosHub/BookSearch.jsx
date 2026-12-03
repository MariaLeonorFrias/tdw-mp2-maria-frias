

import React from "react";

function BookSearch({
                        query,
                        onQueryChange,
                        category,
                        onCategoryChange,
                        categories,
                        onSearch,
                        loading,
                    }) {
    const handleSubmit = (event) => {
        event.preventDefault();
        onSearch();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                    <input
                        type="search"
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        placeholder="Pesquisar por título, autor ou tema..."
                        className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-black transition-colors"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-black text-white rounded-lg px-7 py-3 text-sm hover:bg-gray-800 disabled:opacity-50 transition-colors"
                >
                    {loading ? "A pesquisar..." : "Pesquisar"}
                </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <label htmlFor="book-category" className="text-sm text-gray-500">
                    Categoria:
                </label>

                <select
                    id="book-category"
                    value={category}
                    onChange={(event) => onCategoryChange(event.target.value)}
                    className="border border-gray-200 rounded-lg px-4 py-2.5 text-sm bg-white outline-none focus:border-black"
                >
                    <option value="">Todas as categorias</option>

                    {categories.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>
        </form>
    );
}

export default BookSearch;
