
import { supabase } from "../../supabase/supabaseService";
import {
  getPublicUrl,
  STORAGE_BUCKETS,
} from "../../supabase/storageService";

export async function getPublishedHomepage() {

  try {
    const { data, error } = await supabase
        .from("homepage")
        .select("*")
        .eq("status", "PUBLICADO")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error) {
      console.error("Erro ao obter dados da Homepage:", error);
      throw error;
    }

    if (!data) {
      console.warn("Não foi encontrada nenhuma Homepage publicada.");
      return null;
    }

    // 1. Verificar os dados recebidos do Supabase
    console.log("Dados recebidos do Supabase:", data);

    console.log("Caminho da imagem Hero:", data.hero_image);
    console.log("Caminho da imagem About:", data.about_image);

    // 2. Gerar os URLs públicos das imagens
    const heroImageUrl = data.hero_image
        ? getPublicUrl(STORAGE_BUCKETS.HOMEPAGE, data.hero_image)
        : null;

    const aboutImageUrl = data.about_image
        ? getPublicUrl(STORAGE_BUCKETS.HOMEPAGE, data.about_image)
        : null;

    // 3. Verificar os URLs gerados
    console.log("URLs das imagens:", {
      hero: heroImageUrl,
      about: aboutImageUrl,
    });

    // 4. Devolver os dados completos da Homepage
    return {
      ...data,
      hero_image_url: heroImageUrl,
      about_image_url: aboutImageUrl,
    };

  } catch (error) {
    console.error("Erro no serviço da Homepage:", error);
    throw error;
  }
}
