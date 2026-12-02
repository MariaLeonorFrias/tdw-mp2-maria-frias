
import { supabase } from "./supabaseService";

// Buckets disponíveis
export const STORAGE_BUCKETS = {
    PROFILE: "profile-assets",
    HOMEPAGE: "homepage-assets",
    PROJECTS: "project-assets",
    EXPERIENCES: "experience-assets",
};

// Validar o ficheiro antes do upload
function validateFile(file, allowedTypes, maxSizeMB) {
    if (!file) {
        throw new Error("Nenhum ficheiro foi selecionado.");
    }

    if (!allowedTypes.includes(file.type)) {
        throw new Error("Formato de ficheiro não permitido.");
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
        throw new Error(`O ficheiro não pode exceder ${maxSizeMB} MB.`);
    }
}

// Gerar um nome único para cada ficheiro
function generateFileName(file) {
    const extension = file.name.split(".").pop().toLowerCase();

    return `${crypto.randomUUID()}.${extension}`;
}

// Upload de ficheiros
export async function uploadFile({
    bucket,
    file,
    firebaseUid,
    folder = "",
    allowedTypes,
    maxSizeMB = 5,
}) {
    if (!firebaseUid) {
        throw new Error("Utilizador não autenticado.");
    }

    validateFile(file, allowedTypes, maxSizeMB);

    const fileName = generateFileName(file);

    // UID como primeira pasta, conforme as políticas RLS
    const filePath = [
        firebaseUid,
        folder,
        fileName,
    ].filter(Boolean).join("/");

    const { data, error } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
        });

    if (error) {
        console.error("Erro no upload:", error);
        throw error;
    }

    return data.path;
}

// Eliminar ficheiro
export async function deleteFile(bucket, filePath) {
    if (!filePath) return;

    const { error } = await supabase.storage
        .from(bucket)
        .remove([filePath]);

    if (error) {
        console.error("Erro ao eliminar ficheiro:", error);
        throw error;
    }
}

// Obter URL de ficheiro público
export function getPublicUrl(bucket, filePath) {
    if (!filePath) return null;

    const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

    return data.publicUrl;
}

// Gerar URL temporária de ficheiro privado
export async function getSignedUrl(
    bucket,
    filePath,
    expiresIn = 3600
) {
    if (!filePath) return null;

    const { data, error } = await supabase.storage
        .from(bucket)
        .createSignedUrl(filePath, expiresIn);

    if (error) {
        console.error("Erro ao gerar URL assinada:", error);
        throw error;
    }

    return data.signedUrl;
}
