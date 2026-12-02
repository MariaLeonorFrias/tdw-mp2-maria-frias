
import { supabase } from "../../supabase/supabaseService";
import {
    getPublicUrl,
    STORAGE_BUCKETS
} from "../../supabase/storageService";

function formatProject(project) {
    return {
        ...project,
        cover_image_url: project.cover_image
            ? getPublicUrl(STORAGE_BUCKETS.PROJECTS, project.cover_image)
            : null
    };
}

// Projetos publicados
export async function getPublishedProjects() {
    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("status", "PUBLICADO")
        .order("published_at", { ascending: false });

    if (error) throw error;

    return (data || []).map(formatProject);
}

// Projetos selecionados para a Homepage
export async function getFeaturedProjects(limit = 3) {
    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("status", "PUBLICADO")
        .eq("featured", true)
        .order("featured_order", {
            ascending: true,
            nullsFirst: false
        })
        .limit(limit);

    if (error) throw error;

    return (data || []).map(formatProject);
}

// Consultar um projeto pelo seu slug
export async function getProjectBySlug(slug) {
    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("slug", slug)
        .eq("status", "PUBLICADO")
        .maybeSingle();

    if (error) throw error;

    return data ? formatProject(data) : null;
}
// Consultar as secções de um projeto
export async function getProjectSections(projectId) {
    const { data, error } = await supabase
        .from("project_sections")
        .select("*")
        .eq("project_id", projectId)
        .order("display_order", { ascending: true });

    if (error) throw error;

    return data || [];
}