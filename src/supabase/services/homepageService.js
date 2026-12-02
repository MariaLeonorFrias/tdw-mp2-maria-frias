
import { supabase } from "../../supabase/supabaseService";
import {
    getPublicUrl,
    STORAGE_BUCKETS
} from "../../supabase/storageService";

export async function getPublishedHomepage() {
    const { data, error } = await supabase
        .from("homepage")
        .select("*")
        .eq("status", "PUBLICADO")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error) throw error;

    if (!data) return null;

    return {
        ...data,
        hero_image_url: data.hero_image
            ? getPublicUrl(STORAGE_BUCKETS.HOMEPAGE, data.hero_image)
            : null
    };
}
