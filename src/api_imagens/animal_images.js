
const ACCESS_KEY = "g26CJUPRo6JLymy-_UAlpXOUokXM3RrXQdVzAXavy_4";


const BREED_QUERY_OVERRIDE = {
    // Cães
    "Labrador Retriever": "labrador retriever dog pet",
    "Golden Retriever": "golden retriever dog pet",
    "Pastor Alemão": "german shepherd dog pet",
    "Bulldog Francês": "french bulldog dog pet",
    "Poodle (Caniche)": "poodle dog pet",
    "Beagle": "beagle dog pet",

    // Gatos
    "Gato Siamês": "siamese cat pet",
    "Gato Persa": "persian cat pet",
    "Maine Coon": "maine coon cat pet",
    "British Shorthair": "british shorthair cat pet",

    // Pequenos mamíferos
    "Coelho doméstico": "pet rabbit domestic",
    "Porquinho-da-Indía": "guinea pig pet",
    "Porquinho‑da‑Índia": "guinea pig pet",
};
export const getBreedImages = async (breedName, species, count = 5) => {
    if (!breedName || !ACCESS_KEY) return [];

    // 1) escolhe a query
    const override = BREED_QUERY_OVERRIDE[breedName];
    const baseQuery = override || `${breedName} ${species} pet`;
    const query = encodeURIComponent(baseQuery);

    // 2) pedido à Unsplash
    const res = await fetch(
        `https://api.unsplash.com/search/photos?query=${query}&per_page=15&orientation=landscape&order_by=relevant&content_filter=high`,
        {
            headers: {
                Authorization: `Client-ID ${ACCESS_KEY}`,
            },
        }
    );
    const data = await res.json();
    if (!data.results) return [];

    // 3) escolhe só as primeiras N mais relevantes
    const best = data.results.slice(0, count);
    return best.map((photo) => photo.urls.regular);
};


