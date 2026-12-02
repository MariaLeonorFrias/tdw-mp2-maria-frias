
import { supabase } from "../../supabase/supabaseService";
import {
    getPublicUrl,
    STORAGE_BUCKETS
} from "../../supabase/storageService";

export async function getPublishedProfile() {
    const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("status", "PUBLICADO")
        .limit(1)
        .maybeSingle();

    if (error) throw error;

    if (!data) return null;

    return {
        ...data,
        profile_image_url: data.profile_image
            ? getPublicUrl(STORAGE_BUCKETS.PROFILE, data.profile_image)
            : null
    };
}
