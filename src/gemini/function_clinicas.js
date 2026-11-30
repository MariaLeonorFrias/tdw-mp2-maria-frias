import { getClinicasPorBounds } from "../supabase/clinicasService";

function construirBoundsAPartirDePonto(lat, lng, delta = 0.05) {
    return {
        north: lat + delta,
        south: lat - delta,
        east: lng + delta,
        west: lng - delta,
    };
}

export async function sugerirClinicasProximas({ latitude, longitude }) {
    if (typeof latitude !== "number" || typeof longitude !== "number") {
        throw new Error("Coordenadas inválidas para sugerir clínicas");
    }

    const bounds = construirBoundsAPartirDePonto(latitude, longitude);
    const clinicas = await getClinicasPorBounds(bounds);

    return clinicas.slice(0, 3).map((c) => ({
        id: c.id,
        nome: c.nome || "Clínica veterinária",
        telefone: c.telefone || null,
        latitude: c.latitude,
        longitude: c.longitude,
    }));
}
