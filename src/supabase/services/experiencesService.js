
import { supabase } from "../supabaseService";
import {
    getPublicUrl,
    STORAGE_BUCKETS
} from "../storageService";

function formatExperience(experience) {
    return {
        ...experience,
        image_url: experience.image_path
            ? getPublicUrl(
                STORAGE_BUCKETS.EXPERIENCES,
                experience.image_path
            )
            : null
    };
}

export async function getPublishedExperiences(limit = 3) {
    const { data, error } = await supabase
        .from("experiences")
        .select("*")
        .eq("status", "PUBLICADO")
        .order("display_order", { ascending: true })
        .limit(limit);

    if (error) throw error;

    return (data || []).map(formatExperience);
}
