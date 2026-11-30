let gapiLoaded = false;

export function loadGapi() {
    return new Promise((resolve, reject) => {
        if (gapiLoaded && window.gapi) return resolve();

        const script = document.createElement("script");
        script.src = "https://apis.google.com/js/api.js";
        script.async = true;

        script.onload = () => {
            gapiLoaded = true;

            // Carregar módulo "client"
            window.gapi.load("client", () => {
                resolve();
            });
        };

        script.onerror = () => reject("Erro ao carregar gapi");

        document.body.appendChild(script);
    });
}
