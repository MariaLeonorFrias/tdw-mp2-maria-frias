const ANIMALS_API_KEY = "NDjx2xAFruuEsDtN2shcCQ==qQem5mOJQxH76RcD";

export const getAnimalByName = async (name) => {
    if (!name) return null;

    try {
        const response = await fetch(
            `https://api.api-ninjas.com/v1/animals?name=${encodeURIComponent(name)}`,
            {
                headers: {
                    "X-Api-Key": ANIMALS_API_KEY, // header exigido [web:24][web:92]
                },
            }
        );

        if (!response.ok) {
            console.error("Erro na resposta Animals API:", response.status);
            return null;
        }

        const data = await response.json(); // devolve array [web:24]
        return data[0] || null;
    } catch (err) {
        console.error("Erro ao chamar Animals API:", err);
        return null;
    }
};
