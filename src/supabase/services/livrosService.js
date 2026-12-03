
const GOOGLE_BOOKS_API = "https://www.googleapis.com/books/v1/volumes";

const API_KEY = process.env.REACT_APP_GOOGLE_BOOKS_API_KEY;

export const BOOK_CATEGORIES = [
    "UX/UI & Product Design",
    "Web Development",
    "Digital Communication & Multimedia",
    "Artificial Intelligence",
    "Human-Computer Interaction",
];

const CATEGORY_SUBJECTS = {
    "UX/UI & Product Design": "User Experience Design",
    "Web Development": "Web Development",
    "Digital Communication & Multimedia": "Digital Media",
    "Artificial Intelligence": "Artificial Intelligence",
    "Human-Computer Interaction": "Human Computer Interaction",
};

// Normalizar os dados recebidos da Google Books API
function formatBook(book) {
    const info = book.volumeInfo || {};

    return {
        id: book.id,
        title: info.title || "Título indisponível",
        authors: info.authors || ["Autor desconhecido"],
        publisher: info.publisher || "Editora não disponível",
        publishedDate: info.publishedDate || "Data não disponível",
        description: info.description || "Sem descrição disponível.",
        categories: info.categories || [],
        pageCount: info.pageCount || null,
        language: info.language || null,
        thumbnail:
            info.imageLinks?.thumbnail?.replace("http://", "https://") || null,
        previewLink: info.previewLink || null,
        infoLink: info.infoLink || null,
    };
}

// Construir URL para os pedidos à API
function buildApiUrl(path = "", params = {}) {
    if (!API_KEY) {
        throw new Error(
            "A chave da Google Books API não foi encontrada. Verifica o ficheiro .env."
        );
    }

    const searchParams = new URLSearchParams({
        ...params,
        key: API_KEY,
    });

    return `${GOOGLE_BOOKS_API}${path}?${searchParams.toString()}`;
}

// Pesquisar livros
export async function searchBooks({
                                      query = "",
                                      category = "",
                                      startIndex = 0,
                                      maxResults = 12,
                                      orderBy = "relevance",
                                  } = {}) {
    const searchTerms = [];

    if (query.trim()) {
        searchTerms.push(query.trim());
    }

    if (category && CATEGORY_SUBJECTS[category]) {
        searchTerms.push(`subject:${CATEGORY_SUBJECTS[category]}`);
    }

    if (searchTerms.length === 0) {
        throw new Error("Introduz uma pesquisa ou seleciona uma categoria.");
    }

    const url = buildApiUrl("", {
        q: searchTerms.join(" "),
        startIndex: String(startIndex),
        maxResults: String(Math.min(maxResults, 40)),
        orderBy,
        printType: "books",
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Não foi possível carregar os livros.");
    }

    const data = await response.json();

    return {
        totalItems: data.totalItems || 0,
        books: (data.items || []).map(formatBook),
    };
}

// Consultar detalhes de um livro
export async function getBookById(bookId) {
    if (!bookId) {
        throw new Error("ID do livro não encontrado.");
    }

    const url = buildApiUrl(`/${encodeURIComponent(bookId)}`);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Não foi possível carregar os detalhes do livro.");
    }

    const data = await response.json();

    return formatBook(data);
}
