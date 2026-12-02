
import { supabase } from "../../supabase/supabaseService";

export async function getVisibleSocialLinks(profileId) {
    if (!profileId) return [];

    const { data, error } = await supabase
        .from("social_links")
        .select("*")
        .eq("profile_id", profileId)
        .eq("is_visible", true)
        .order("display_order", { ascending: true });

    if (error) throw error;

    return data || [];
}
