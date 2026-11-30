import supabase from "./supabaseClient";

export async function getSpeciesBreeds() {
    try {
        const { data, error } = await supabase
            .from("species_breeds")
            .select("*")
            .order("species", { ascending: true })
            .order("breed_name", { ascending: true });

        if (error) {
            console.error("❌ Erro ao buscar species_breeds:", error);
            return [];
        }

        return data || [];
    } catch (err) {
        console.error("❌ Erro inesperado ao buscar species_breeds:", err);
        return [];
    }
}
