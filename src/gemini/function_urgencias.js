import { getUrgenciasPorBounds } from "../supabase/emergencias_mapa";

// Expande um pouco a área em torno da localização do user
function construirBoundsAPartirDePonto(lat, lng, delta = 0.05) {
    return {
        north: lat + delta,
        south: lat - delta,
        east: lng + delta,
        west: lng - delta,
    };
}

// Função para o ChatVet: devolve máx. 3 urgências próximas
export async function sugerirUrgenciasProximas({ latitude, longitude }) {
    if (typeof latitude !== "number" || typeof longitude !== "number") {
        throw new Error("Coordenadas inválidas para sugerir urgências");
    }

    const bounds = construirBoundsAPartirDePonto(latitude, longitude);
    const urgencias = await getUrgenciasPorBounds(bounds);

    // Mapeia só o que interessa mostrar no Chat
    const top = urgencias.slice(0, 3).map((u) => ({
        id: u.id,
        nome: u.nome || "Serviço de urgência veterinária",
        telefone: u.telefone || null,
        latitude: u.latitude,
        longitude: u.longitude,
    }));

    return top;
}
