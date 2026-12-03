import { supabase } from "../supabaseService.js";
import { auth } from "../../firebase/Firebaseconfig.js";

const GOOGLE_BOOKS_API = "https://www.googleapis.com/books/v1/volumes";
const API_KEY = process.env.REACT_APP_GOOGLE_BOOKS_API_KEY;

/* -------------------------------------------------------------------------- */
/*  Categorias                                                                */
/* -------------------------------------------------------------------------- */

export const BOOK_CATEGORIES = [
    "UX/UI & Product Design",
    "Web Development",
    "Digital Communication & Multimedia",
    "Artificial Intelligence",
    "Human-Computer Interaction",
    "Graphic Design",
];

const CATEGORY_CONFIG = {
    "UX/UI & Product Design": {
        queries: [
            '"user experience design"',
            '"user interface design"',
            '"usability testing"',
            '"UX research"',
            '"product design"',
            '"design systems"',
        ],
        keywords: [
            "user experience", "ux design", "user interface",
            "interface design", "usability", "interaction design",
            "user research", "design system", "product design",
            "wireframe", "prototyping", "information architecture",
            "design thinking", "human centered design",
            "user centered design", "accessibility", "figma",
            "mobile app design", "visual design", "service design",
        ],
        negativeKeywords: [
            "interior design", "fashion design", "landscape design",
            "jewelry", "jewellery", "garden design", "floral design",
        ],
        trustedAuthors: [
            "don norman", "steve krug", "jakob nielsen",
            "alan cooper", "jesse james garrett", "jenifer tidwell",
            "jon yablonski", "kim goodwin", "erika hall",
            "indi young", "jeff gothelf", "luke wroblewski",
            "dan saffer", "jeff johnson", "tom greever",
        ],
        fastMoving: false,
    },

    "Web Development": {
        queries: [
            '"web development"',
            '"front-end development"',
            '"JavaScript" "web applications"',
            '"React" JavaScript',
            '"HTML" "CSS"',
            '"responsive web design"',
        ],
        keywords: [
            "web development", "web developer", "frontend",
            "front end", "javascript", "typescript", "react",
            "html", "css", "node js", "nodejs",
            "web application", "responsive web design",
            "web accessibility", "web performance",
            "full stack", "next js", "progressive web",
        ],
        negativeKeywords: [
            "child development", "personal development",
            "career development", "economic development",
            "community development", "human development",
            "real estate development", "leadership development",
        ],
        trustedAuthors: [
            "kyle simpson", "marijn haverbeke", "eric meyer",
            "jon duckett", "ethan marcotte", "jeremy keith",
            "lea verou", "addy osmani", "david flanagan",
            "nicholas zakas", "alex banks", "eve porcello",
            "brad frost", "kirupa chinnathambi",
        ],
        fastMoving: true,
    },

    "Digital Communication & Multimedia": {
        queries: [
            '"digital media"',
            '"multimedia design"',
            '"digital communication"',
            '"interactive media"',
            '"visual communication"',
            '"digital storytelling"',
        ],
        keywords: [
            "digital media", "multimedia", "digital communication",
            "interactive media", "digital content",
            "visual communication", "digital storytelling",
            "new media", "social media", "motion graphics",
            "video production", "content strategy", "media design",
            "transmedia", "web content", "digital culture",
            "ux writing", "content design",
        ],
        negativeKeywords: [
            "public speaking", "interpersonal communication",
            "nonverbal communication", "marriage", "couples",
            "parenting", "sign language", "business etiquette",
            "communication disorders", "speech therapy",
        ],
        trustedAuthors: [
            "lev manovich", "henry jenkins", "clay shirky",
            "marshall mcluhan", "jay david bolter",
            "janet murray", "nicholas negroponte",
        ],
        fastMoving: false,
    },

    "Artificial Intelligence": {
        queries: [
            '"artificial intelligence"',
            '"machine learning"',
            '"generative AI"',
            '"deep learning"',
            '"large language models"',
            '"human-centered AI"',
        ],
        keywords: [
            "artificial intelligence", "machine learning",
            "deep learning", "neural network", "generative ai",
            "generative artificial intelligence",
            "large language models", "llm",
            "natural language processing", "nlp",
            "prompt engineering", "computer vision",
            "human centered ai", "ai design", "data science",
            "reinforcement learning", "transformers",
        ],
        negativeKeywords: [
            "emotional intelligence", "spiritual intelligence",
            "social intelligence", "business intelligence",
            "military intelligence", "intelligence agency",
            "artificial insemination", "artificial flowers",
        ],
        trustedAuthors: [
            "stuart russell", "peter norvig", "ian goodfellow",
            "aurelien geron", "francois chollet",
            "christopher bishop", "chip huyen",
            "sebastian raschka", "andrew ng",
            "kevin murphy", "yoshua bengio", "trevor hastie",
        ],
        fastMoving: true,
    },

    "Human-Computer Interaction": {
        queries: [
            '"human-computer interaction"',
            '"interaction design"',
            '"usability engineering"',
            '"user-centered design"',
            '"human factors" computing',
            '"interactive systems" design',
        ],
        keywords: [
            "human computer interaction", "hci",
            "interaction design", "usability engineering",
            "usability", "human factors", "user centered design",
            "interactive systems", "user interface",
            "ergonomics", "affordance", "mental model",
            "input devices", "user study", "user studies",
            "accessibility", "ubiquitous computing",
        ],
        negativeKeywords: [
            "human resources", "human relations",
            "human rights", "human anatomy",
            "human sexuality", "interior design",
        ],
        trustedAuthors: [
            "alan dix", "ben shneiderman", "jenny preece",
            "yvonne rogers", "helen sharp", "scott mackenzie",
            "jonathan lazar", "bill buxton", "don norman",
            "jakob nielsen", "jeff johnson",
        ],
        fastMoving: false,
    },

    "Graphic Design": {
        queries: [
            '"graphic design"',
            '"typography"',
            '"visual design" principles',
            '"grid systems" design',
            '"color theory" design',
            '"branding" "visual identity"',
        ],
        keywords: [
            "graphic design", "typography", "typeface",
            "type design", "layout", "grid systems",
            "color theory", "visual identity", "branding",
            "logo design", "visual communication",
            "composition", "editorial design",
            "design principles", "visual design",
            "poster design", "lettering", "brand identity",
        ],
        negativeKeywords: [
            "interior design", "fashion design",
            "tattoo", "landscape architecture", "nail art",
            "makeup", "jewelry", "jewellery", "knitting",
            "embroidery",
        ],
        trustedAuthors: [
            "ellen lupton", "josef muller brockmann",
            "timothy samara", "steven heller", "david dabner",
            "robert bringhurst", "jan tschichold",
            "alina wheeler", "jan white", "paul rand",
            "josef albers", "armin hofmann",
        ],
        fastMoving: false,
    },
};

const TRUSTED_PUBLISHERS = [
    "o reilly", "manning", "pragmatic bookshelf", "packt",
    "apress", "wiley", "mit press", "springer", "routledge",
    "peachpit", "new riders", "rosenfeld", "a book apart",
    "smashing", "addison wesley", "pearson", "morgan kaufmann",
    "elsevier", "no starch", "cambridge university press",
    "oxford university press", "princeton architectural press",
    "thames hudson", "laurence king", "focal press",
    "crc press", "taylor francis", "sitepoint",
    "nielsen norman", "interaction design foundation",
    "mcgraw hill", "sage", "phaidon",
];

const EXCLUDED_GOOGLE_CATEGORIES = [
    "juvenile fiction", "cooking", "religion", "poetry",
    "self help", "humor", "health fitness",
    "sports recreation", "travel", "pets", "gardening",
    "family relationships", "true crime",
];

const EXCLUDED_TITLE_TERMS = [
    "coloring book", "colouring book", "planner",
    "sudoku", "cookbook", "word search", "crossword",
];

const ALLOWED_LANGUAGES = ["en", "pt"];
const MIN_TOPICAL_SCORE = 5;

/* -------------------------------------------------------------------------- */
/*  Utilitários                                                               */
/* -------------------------------------------------------------------------- */

function normalizeText(value = "") {
    return String(value)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function containsTerm(text, term) {
    if (!text || !term) return false;

    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = term.length <= 3
        ? `\\b${escaped}\\b`
        : `\\b${escaped}(?:s|es)?\\b`;

    return new RegExp(pattern, "i").test(text);
}

function formatPublishedDate(date) {
    if (!date) return null;

    const match = String(date).match(
        /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/
    );

    if (!match) return null;

    const [, year, month, day] = match;

    if (!month) return year;

    const parsedDate = new Date(
        Number(year),
        Number(month) - 1,
        day ? Number(day) : 1
    );

    if (
        parsedDate.getFullYear() !== Number(year) ||
        parsedDate.getMonth() !== Number(month) - 1 ||
        (day && parsedDate.getDate() !== Number(day))
    ) {
        return null;
    }

    return parsedDate.toLocaleDateString("pt-PT", {
        ...(day ? { day: "numeric" } : {}),
        month: "long",
        year: "numeric",
    });
}

function getPublishedYear(date) {
    const match = date && String(date).match(/^(\d{4})/);
    return match ? Number(match[1]) : null;
}

function getBookThumbnail(imageLinks = {}) {
    const image =
        imageLinks.extraLarge ||
        imageLinks.large ||
        imageLinks.medium ||
        imageLinks.thumbnail ||
        imageLinks.smallThumbnail;

    if (!image) return null;

    return image
        .replace(/^http:\/\//i, "https://")
        .replace("&edge=curl", "");
}

function formatBook(book) {
    const info = book.volumeInfo || {};

    const description = (info.description || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    return {
        id: book.id,
        title: info.title || "Título indisponível",
        subtitle: info.subtitle || "",
        authors: info.authors?.length ? info.authors : [],
        publisher: info.publisher || "",
        publishedDate: formatPublishedDate(info.publishedDate),
        publishedDateRaw: info.publishedDate || null,
        publishedYear: getPublishedYear(info.publishedDate),
        description: description || "Sem descrição disponível.",
        categories: info.categories || [],
        pageCount: info.pageCount || null,
        language: info.language || null,
        thumbnail: getBookThumbnail(info.imageLinks),
        previewLink: info.previewLink || null,
        infoLink: info.infoLink || null,
        isbn:
            info.industryIdentifiers?.find(
                (identifier) => identifier.type === "ISBN_13"
            )?.identifier || null,
        averageRating: info.averageRating || null,
        ratingsCount: info.ratingsCount || 0,
    };
}

/* -------------------------------------------------------------------------- */
/*  Filtros e relevância                                                      */
/* -------------------------------------------------------------------------- */

function isOutOfScope(book) {
    const title = normalizeText(`${book.title} ${book.subtitle}`);
    const categories = normalizeText(book.categories.join(" "));

    if (
        EXCLUDED_TITLE_TERMS.some((term) =>
            containsTerm(title, normalizeText(term))
        )
    ) {
        return true;
    }

    if (
        EXCLUDED_GOOGLE_CATEGORIES.some((term) =>
            containsTerm(categories, normalizeText(term))
        )
    ) {
        return true;
    }

    if (book.language) {
        const language = book.language.slice(0, 2).toLowerCase();
        if (!ALLOWED_LANGUAGES.includes(language)) return true;
    }

    return false;
}

function getMetadataQuality(book) {
    let score = 0;

    if (book.title && book.title !== "Título indisponível") score += 2;
    if (book.authors.length) score += 2;
    if (book.publisher) score += 1;
    if (book.description !== "Sem descrição disponível.") score += 1;
    if (book.publishedYear) score += 1;
    if (book.pageCount) score += 1;
    if (book.isbn) score += 1;
    if (book.thumbnail) score += 1;

    return score;
}

function calculateTopicalScore(book, config) {
    const title = normalizeText(`${book.title} ${book.subtitle}`);
    const categories = normalizeText(book.categories.join(" "));
    const description = normalizeText(book.description);
    const authors = normalizeText(book.authors.join(" "));

    let score = 0;
    let descriptionHits = 0;

    config.keywords.forEach((keyword) => {
        const term = normalizeText(keyword);

        if (containsTerm(title, term)) score += 8;
        if (containsTerm(categories, term)) score += 5;

        if (
            descriptionHits < 4 &&
            containsTerm(description, term)
        ) {
            score += 1.5;
            descriptionHits += 1;
        }
    });

    score = Math.min(score, 35);

    if (
        containsTerm(categories, "computers") ||
        containsTerm(categories, "design") ||
        containsTerm(categories, "technology")
    ) {
        score += 2;
    }

    if (
        config.trustedAuthors.some((author) =>
            containsTerm(authors, normalizeText(author))
        )
    ) {
        score += 5;
    }

    const hasNegativeTerm = config.negativeKeywords.some((keyword) => {
        const term = normalizeText(keyword);
        return containsTerm(title, term) ||
            containsTerm(categories, term);
    });

    if (hasNegativeTerm) score -= 12;

    return score;
}

function matchesUserQuery(book, userQuery) {
    const tokens = normalizeText(userQuery)
        .split(" ")
        .filter((token) => token.length > 2);

    if (!tokens.length) {
        return { inTitle: false, inText: false };
    }

    const title = normalizeText(`${book.title} ${book.subtitle}`);
    const fullText = normalizeText(
        `${title} ${book.categories.join(" ")} ${book.description}`
    );

    return {
        inTitle: tokens.every((token) => containsTerm(title, token)),
        inText: tokens.every((token) => containsTerm(fullText, token)),
    };
}

function calculateRecencyScore(book, config) {
    if (!book.publishedYear) return 0;

    const age = new Date().getFullYear() - book.publishedYear;

    if (config.fastMoving) {
        if (age <= 3) return 4;
        if (age <= 6) return 2;
        if (age <= 10) return 0;
        if (age > 15) return -4;
        return -2;
    }

    if (age <= 5) return 1.5;
    if (age <= 10) return 0.5;

    return 0;
}

function calculateRatingScore(book) {
    const rating = book.averageRating;
    const count = book.ratingsCount;

    if (!rating || !count) return 0;

    const referenceRating = 3.5;
    const minimumRatings = 20;

    return (
        (count / (count + minimumRatings)) * rating +
        (minimumRatings / (count + minimumRatings)) * referenceRating
    );
}

function calculateRelevance(book, config, userQuery = "") {
    const topicalScore = calculateTopicalScore(book, config);
    const queryMatch = matchesUserQuery(book, userQuery);

    // Uma correspondência clara no título permite uma pesquisa direta,
    // mesmo quando a Google Books fornece poucos metadados temáticos.
    if (topicalScore < MIN_TOPICAL_SCORE && !queryMatch.inTitle) {
        return -Infinity;
    }

    let score = Math.max(topicalScore, 0);

    if (queryMatch.inTitle) score += 12;
    else if (queryMatch.inText) score += 5;

    const publisher = normalizeText(book.publisher);

    if (
        TRUSTED_PUBLISHERS.some((name) =>
            publisher.includes(normalizeText(name))
        )
    ) {
        score += 2;
    }

    score += calculateRecencyScore(book, config);
    score += getMetadataQuality(book) * 0.4;

    const ratingScore = calculateRatingScore(book);

    if (ratingScore) {
        score += (ratingScore - 3.5) * 3;
    }

    return score;
}

/* -------------------------------------------------------------------------- */
/*  Preparação e deduplicação                                                 */
/* -------------------------------------------------------------------------- */

function prepareBooks(items = []) {
    return items
        .map(formatBook)
        .filter((book) =>
            book.id &&
            book.title !== "Título indisponível" &&
            book.authors.length > 0 &&
            book.thumbnail &&
            !isOutOfScope(book)
        );
}

function getDuplicateKey(book) {
    if (book.isbn) return `isbn:${book.isbn}`;

    if (book.id) return `id:${book.id}`;

    return [
        "title",
        normalizeText(book.title),
        normalizeText(book.authors[0] || ""),
    ].join(":");
}

function removeDuplicateBooks(books) {
    const uniqueBooks = new Map();

    books.forEach((book) => {
        const key = getDuplicateKey(book);
        const existing = uniqueBooks.get(key);

        if (
            !existing ||
            book.relevanceScore > existing.relevanceScore
        ) {
            uniqueBooks.set(key, book);
        }
    });

    return Array.from(uniqueBooks.values());
}

/* -------------------------------------------------------------------------- */
/*  Pedidos à Google Books API                                                */
/* -------------------------------------------------------------------------- */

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

const CACHE_TTL = 5 * 60 * 1000;
const responseCache = new Map();

async function fetchGoogleBooks(url) {
    const cached = responseCache.get(url);

    if (cached && Date.now() - cached.time < CACHE_TTL) {
        return cached.data;
    }

    let response;

    try {
        response = await fetch(url);
    } catch (error) {
        throw new Error(
            "Não foi possível estabelecer ligação à Google Books API. Verifica a tua ligação à Internet."
        );
    }

    if (!response.ok) {
        if (response.status === 403) {
            throw new Error(
                "Acesso à Google Books API recusado. Verifica a API Key e as respetivas restrições."
            );
        }

        if (response.status === 429) {
            throw new Error(
                "Foram realizadas demasiadas pesquisas. Aguarda um pouco e tenta novamente."
            );
        }

        throw new Error(
            "Não foi possível carregar os livros. Tenta novamente."
        );
    }

    const data = await response.json();

    if (responseCache.size > 100) {
        responseCache.clear();
    }

    responseCache.set(url, {
        data,
        time: Date.now(),
    });

    return data;
}

async function searchBooksByTerm({
                                     term,
                                     startIndex,
                                     maxResults,
                                     orderBy = "relevance",
                                 }) {
    const url = buildApiUrl("", {
        q: term,
        startIndex: String(startIndex),
        maxResults: String(maxResults),
        orderBy,
        printType: "books",
    });

    return fetchGoogleBooks(url);
}

/* -------------------------------------------------------------------------- */
/*  Construção das pesquisas                                                  */
/* -------------------------------------------------------------------------- */

function buildSearchTerms(cleanQuery, category) {
    const config = CATEGORY_CONFIG[category];

    if (config) {
        // A pesquisa livre é independente das pesquisas temáticas.
        // Assim, não obrigamos o livro a corresponder a duas expressões.
        return cleanQuery
            ? [cleanQuery, ...config.queries]
            : config.queries;
    }

    if (cleanQuery) {
        // Pesquisa geral: não acrescentamos filtros subject obrigatórios.
        return [cleanQuery];
    }

    // Sem pesquisa nem categoria: amostra das diferentes áreas.
    return Object.values(CATEGORY_CONFIG).map(
        (item) => item.queries[0]
    );
}

/* -------------------------------------------------------------------------- */
/*  API pública                                                               */
/* -------------------------------------------------------------------------- */

export async function searchBooks({
                                      query = "",
                                      category = "",
                                      startIndex = 0,
                                      maxResults = 12,
                                      orderBy = "relevance",
                                  } = {}) {
    const cleanQuery = String(query || "").trim();
    const config = CATEGORY_CONFIG[category] || {
        keywords: Object.values(CATEGORY_CONFIG).flatMap(
            (item) => item.keywords
        ),
        negativeKeywords: [],
        trustedAuthors: Object.values(CATEGORY_CONFIG).flatMap(
            (item) => item.trustedAuthors
        ),
        fastMoving: false,
    };

    const searchTerms = buildSearchTerms(cleanQuery, category);

    const safeStartIndex = Math.max(0, Number(startIndex) || 0);
    const safeMaxResults = Math.min(
        40,
        Math.max(1, Number(maxResults) || 12)
    );

    // Pedimos candidatos adicionais porque alguns serão filtrados.
    const resultsPerTerm = Math.min(
        20,
        Math.max(
            10,
            Math.ceil((safeMaxResults * 1.5) / searchTerms.length) + 4
        )
    );

    const responses = await Promise.allSettled(
        searchTerms.map((term) =>
            searchBooksByTerm({
                term,
                startIndex: safeStartIndex,
                maxResults: resultsPerTerm,
            })
        )
    );

    const successfulResponses = responses
        .filter((result) => result.status === "fulfilled")
        .map((result) => result.value);

    if (successfulResponses.length === 0) {
        const failedRequest = responses.find(
            (result) => result.status === "rejected"
        );

        throw failedRequest?.reason || new Error(
            "Não foi possível encontrar livros."
        );
    }

    const allItems = successfulResponses.flatMap(
        (response) => response.items || []
    );

    const scoredBooks = prepareBooks(allItems)
        .map((book) => ({
            ...book,
            relevanceScore: calculateRelevance(
                book,
                config,
                cleanQuery
            ),
        }))
        .filter((book) =>
            Number.isFinite(book.relevanceScore)
        );

    const rankedBooks = removeDuplicateBooks(scoredBooks);

    if (orderBy === "newest") {
        rankedBooks.sort((a, b) => {
            const yearA = a.publishedYear || 0;
            const yearB = b.publishedYear || 0;

            if (yearA !== yearB) {
                return yearB - yearA;
            }

            return b.relevanceScore - a.relevanceScore;
        });
    } else {
        rankedBooks.sort(
            (a, b) => b.relevanceScore - a.relevanceScore
        );
    }

    const finalBooks = rankedBooks
        .slice(0, safeMaxResults)
        .map(({ relevanceScore, ...book }) => book);

    return {
        // Este total é uma estimativa: a API devolve totais por pesquisa.
        totalItems: Math.max(
            0,
            ...successfulResponses.map(
                (response) => response.totalItems || 0
            )
        ),

        visibleItems: finalBooks.length,
        books: finalBooks,

        // Indica que existem mais candidatos no conjunto já recebido.
        // Não garante que a API tenha mais resultados por carregar.
        hasMore: rankedBooks.length > safeMaxResults,

        partialResults:
            successfulResponses.length < searchTerms.length,
    };
}

/*  Detalhes de um livro                                                      */

export async function getBookById(bookId) {
    if (!bookId) {
        throw new Error("ID do livro não encontrado.");
    }

    const url = buildApiUrl(`/${encodeURIComponent(bookId)}`);
    const data = await fetchGoogleBooks(url);

    return formatBook(data);
}


/* -------------------------------------------------------------------------- */
/*  Biblioteca pessoal - Supabase                                             */
/* -------------------------------------------------------------------------- */

function getAuthenticatedUserId() {
    const user = auth.currentUser;

    if (!user) {
        throw new Error("Tens de iniciar sessão para aceder à tua biblioteca.");
    }

    return user.uid;
}

function formatBookForLibrary(book, userId, collections = {}) {
    return {
        user_id: userId,
        google_book_id: book.id || null,
        title: book.title || "Título indisponível",
        authors: book.authors || [],
        description: book.description || null,
        thumbnail: book.thumbnail || null,
        isbn: book.isbn || null,
        publisher: book.publisher || null,
        published_date: book.publishedDateRaw || book.publishedDate || null,
        categories: book.categories || [],
        reference_text: collections.referenceText || null,
        external_url: collections.externalUrl || book.infoLink || book.previewLink || null,
        is_favorite: Boolean(collections.isFavorite),
        is_bibliography: Boolean(collections.isBibliography),
        updated_at: new Date().toISOString(),
    };
}

/**
 * Consulta os livros guardados pelo utilizador.
 * options.collection pode ser "favorites", "bibliography" ou omitido.
 */
export async function getUserLibrary({ collection } = {}) {
    const userId = getAuthenticatedUserId();

    let request = supabase
        .from("library_items")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (collection === "favorites") {
        request = request.eq("is_favorite", true);
    }

    if (collection === "bibliography") {
        request = request.eq("is_bibliography", true);
    }

    const { data, error } = await request;

    if (error) {
        throw new Error(`Não foi possível carregar a biblioteca: ${error.message}`);
    }

    return data || [];
}

/**
 * Guarda um livro nos favoritos, na bibliografia ou em ambos.
 * Se o livro Google Books já existir, atualiza o registo.
 */
export async function saveBookToLibrary(
    book,
    {
        isFavorite = false,
        isBibliography = false,
        referenceText = null,
        externalUrl = null,
    } = {}
) {
    const userId = getAuthenticatedUserId();

    if (!book || !book.title) {
        throw new Error("Os dados do livro são inválidos.");
    }

    if (!isFavorite && !isBibliography) {
        throw new Error("Seleciona pelo menos uma coleção.");
    }

    const bookData = formatBookForLibrary(book, userId, {
        isFavorite,
        isBibliography,
        referenceText,
        externalUrl,
    });

    // Procurar o livro existente, quando tem ID Google Books.
    if (book.id) {
        const { data: existingBook, error: searchError } = await supabase
            .from("library_items")
            .select("*")
            .eq("user_id", userId)
            .eq("google_book_id", book.id)
            .maybeSingle();

        if (searchError) {
            throw new Error(searchError.message);
        }

        if (existingBook) {
            const { data, error } = await supabase
                .from("library_items")
                .update({
                    ...bookData,
                    is_favorite: existingBook.is_favorite || isFavorite,
                    is_bibliography:
                        existingBook.is_bibliography || isBibliography,
                    reference_text:
                        referenceText || existingBook.reference_text,
                    external_url:
                        externalUrl || existingBook.external_url,
                })
                .eq("id", existingBook.id)
                .eq("user_id", userId)
                .select()
                .single();

            if (error) {
                throw new Error(`Não foi possível atualizar o livro: ${error.message}`);
            }

            return data;
        }
    }

    const { data, error } = await supabase
        .from("library_items")
        .insert(bookData)
        .select()
        .single();

    if (error) {
        throw new Error(`Não foi possível guardar o livro: ${error.message}`);
    }

    return data;
}

/**
 * Altera a pertença de um livro às coleções.
 * Se deixar de pertencer a ambas, o registo é eliminado.
 */
export async function updateBookCollections(
    bookId,
    { isFavorite, isBibliography } = {}
) {
    const userId = getAuthenticatedUserId();

    if (!bookId) {
        throw new Error("ID do livro não encontrado.");
    }

    const { data: existingBook, error: searchError } = await supabase
        .from("library_items")
        .select("id, is_favorite, is_bibliography")
        .eq("id", bookId)
        .eq("user_id", userId)
        .single();

    if (searchError) {
        throw new Error(`Não foi possível encontrar o livro: ${searchError.message}`);
    }

    const nextFavorite =
        isFavorite !== undefined ? isFavorite : existingBook.is_favorite;

    const nextBibliography =
        isBibliography !== undefined
            ? isBibliography
            : existingBook.is_bibliography;

    if (!nextFavorite && !nextBibliography) {
        return removeBookFromLibrary(bookId);
    }

    const { data, error } = await supabase
        .from("library_items")
        .update({
            is_favorite: nextFavorite,
            is_bibliography: nextBibliography,
            updated_at: new Date().toISOString(),
        })
        .eq("id", bookId)
        .eq("user_id", userId)
        .select()
        .single();

    if (error) {
        throw new Error(`Não foi possível atualizar as coleções: ${error.message}`);
    }

    return data;
}

/**
 * Remove completamente um livro da biblioteca pessoal.
 */
export async function removeBookFromLibrary(bookId) {
    const userId = getAuthenticatedUserId();

    if (!bookId) {
        throw new Error("ID do livro não encontrado.");
    }

    const { error } = await supabase
        .from("library_items")
        .delete()
        .eq("id", bookId)
        .eq("user_id", userId);

    if (error) {
        throw new Error(`Não foi possível remover o livro: ${error.message}`);
    }

    return true;
}

