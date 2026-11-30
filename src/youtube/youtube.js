import YTSearch from "youtube-api-search";

// ⚠ mete aqui a tua chave diretamente
const API_KEY = "AIzaSyDcRS0brje55KR9ZsWqJvcEulmblqez1OY";

export const videoSearch = (term) =>
    new Promise((resolve, reject) => {
        if (!term) return resolve([]);

        const opts = {
            key: API_KEY,
            term,
            maxResults: 12,
        };

        YTSearch(opts, (videos) => {
            if (!videos) {
                reject(new Error("Sem vídeos devolvidos do YouTube"));
            } else {
                resolve(videos);
            }
        });
    });