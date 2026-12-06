
import { supabase } from "../supabaseService";

import {
  getPublicUrl,
  getSignedUrl,
  STORAGE_BUCKETS,
} from "../storageService";

// --------------------------------------------------
// PERFIL PÚBLICO
// --------------------------------------------------

export async function getPublishedProfile() {
  const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("status", "PUBLICADO")
      .limit(1)
      .maybeSingle();

  if (error) throw error;

  if (!data) return null;

  // Obter URLs dos ficheiros
  const [cvUrl] = await Promise.all([
    data.cv_url
        ? getSignedUrl(STORAGE_BUCKETS.PROFILE, data.cv_url)
        : null,
  ]);

  return {
    ...data,

    // Fotografia
    profile_image_url: data.profile_image
        ? getPublicUrl(STORAGE_BUCKETS.PROFILE, data.profile_image)
        : null,

    // Currículo
    cv_download_url: cvUrl || null,

    // Áreas de interesse
    interests: Array.isArray(data.interests)
        ? data.interests
        : [],
  };
}

// --------------------------------------------------
// CONSULTAR PERFIL CMS
// --------------------------------------------------

export async function getCMSProfile(firebaseUid) {
  if (!firebaseUid) {
    throw new Error("Utilizador não autenticado.");
  }

  const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("firebase_uid", firebaseUid)
      .maybeSingle();

  if (error) throw error;

  return data;
}

// --------------------------------------------------
// URLS TEMPORÁRIOS DOS FICHEIROS
// --------------------------------------------------

export async function getProfileFileUrls(profile) {
  if (!profile) {
    return {
      imageUrl: "",
      cvUrl: "",
    };
  }

  const [imageUrl, cvUrl] = await Promise.all([
    profile.profile_image
        ? getSignedUrl(STORAGE_BUCKETS.PROFILE, profile.profile_image)
        : null,

    profile.cv_url
        ? getSignedUrl(STORAGE_BUCKETS.PROFILE, profile.cv_url)
        : null,
  ]);

  return {
    imageUrl: imageUrl || "",
    cvUrl: cvUrl || "",
  };
}

// --------------------------------------------------
// GUARDAR PERFIL
// --------------------------------------------------

export async function saveProfile({ firebaseUid, profileData }) {
  if (!firebaseUid) {
    throw new Error("Utilizador não autenticado.");
  }

  const { data: existingProfile, error: lookupError } = await supabase
      .from("profiles")
      .select("id")
      .eq("firebase_uid", firebaseUid)
      .maybeSingle();

  if (lookupError) throw lookupError;

  const dataToSave = {
    ...profileData,
    firebase_uid: firebaseUid,
    updated_at: new Date().toISOString(),
  };

  const result = existingProfile
      ? await supabase
          .from("profiles")
          .update(dataToSave)
          .eq("id", existingProfile.id)
          .eq("firebase_uid", firebaseUid)
          .select("*")
          .single()
      : await supabase
          .from("profiles")
          .insert({
            ...dataToSave,
            status: "RASCUNHO",
          })
          .select("*")
          .single();

  if (result.error) throw result.error;

  return result.data;
}

// --------------------------------------------------
// PUBLICAR / RETIRAR DE PUBLICAÇÃO
// --------------------------------------------------

export async function updateProfileStatus({ firebaseUid, status }) {
  if (!firebaseUid) {
    throw new Error("Utilizador não autenticado.");
  }

  if (!["PUBLICADO", "RASCUNHO"].includes(status)) {
    throw new Error("Estado de publicação inválido.");
  }

  const { data, error } = await supabase
      .from("profiles")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("firebase_uid", firebaseUid)
      .select("*")
      .single();

  if (error) throw error;

  return data;
}


// --------------------------------------------------
// CONSULTAR PERFIL PARA A PÁGINA SOBRE MIM
// --------------------------------------------------

export async function getProfile() {
  const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .limit(1)
      .maybeSingle();

  if (error) throw error;

  if (!data) return null;

  const [cvUrl] = await Promise.all([
    data.cv_url
        ? getSignedUrl(STORAGE_BUCKETS.PROFILE, data.cv_url)
        : null,
  ]);

  return {
    ...data,

    profile_image_url: data.profile_image
        ? getPublicUrl(STORAGE_BUCKETS.PROFILE, data.profile_image)
        : null,

    cv_download_url: cvUrl || null,

    interests: Array.isArray(data.interests)
        ? data.interests
        : [],
  };
}
