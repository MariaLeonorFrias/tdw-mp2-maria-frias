
import { supabase } from "../supabaseService";
import {
  uploadFile,
  deleteFile,
  getPublicUrl,
  STORAGE_BUCKETS,
} from "../storageService";

// --------------------------------------------------
// FUNÇÕES AUXILIARES
// --------------------------------------------------

function formatExperience(experience) {
  return {
    ...experience,
    image_url: experience.image_path
        ? getPublicUrl(STORAGE_BUCKETS.EXPERIENCES, experience.image_path)
        : null,
  };
}

function normalizeSectionContent(content) {
  if (!content) return {};

  if (typeof content === "string") {
    try {
      return JSON.parse(content);
    } catch {
      return { text: content };
    }
  }

  return { ...content };
}

function getSectionImagePaths(content) {
  const normalized = normalizeSectionContent(content);

  const possiblePaths = [
    normalized.image_path,
    normalized.image,
    normalized.image_url,
    normalized.url,
  ];

  return [
    ...new Set(
        possiblePaths.filter(
            (path) =>
                typeof path === "string" &&
                path.trim() !== "" &&
                !path.startsWith("http")
        )
    ),
  ];
}

function formatSection(section) {
  const content = normalizeSectionContent(section.content);

  const imagePath =
      content.image_path ||
      content.image ||
      content.image_url ||
      content.url ||
      null;

  const imageUrl = imagePath
      ? imagePath.startsWith("http")
          ? imagePath
          : getPublicUrl(STORAGE_BUCKETS.EXPERIENCES, imagePath)
      : null;

  return {
    ...section,
    content: {
      ...content,
      ...(imageUrl
          ? {
            image_url: imageUrl,
            imageUrl,
          }
          : {}),
    },
  };
}

async function deleteSectionImages(paths = []) {
  const uniquePaths = [...new Set(paths)];

  for (const path of uniquePaths) {
    await deleteFile(STORAGE_BUCKETS.EXPERIENCES, path).catch((error) => {
      console.warn(
          "Não foi possível eliminar uma imagem de secção:",
          error
      );
    });
  }
}

// --------------------------------------------------
// EXPERIÊNCIAS PÚBLICAS
// --------------------------------------------------

// Obter experiências publicadas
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

// Consultar uma experiência pelo ID
export async function getExperienceById(experienceId) {
  const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .eq("id", experienceId)
      .eq("status", "PUBLICADO")
      .maybeSingle();

  if (error) throw error;

  return data ? formatExperience(data) : null;
}

// Consultar secções de uma experiência pública
export async function getExperienceSections(experienceId) {
  const { data, error } = await supabase
      .from("experience_sections")
      .select("*")
      .eq("experience_id", experienceId)
      .order("display_order", { ascending: true });

  if (error) throw error;

  return (data || []).map(formatSection);
}

// --------------------------------------------------
// EXPERIÊNCIAS NO CMS
// --------------------------------------------------

// Obter todas as experiências pertencentes ao utilizador
export async function getCMSExperiences(firebaseUid) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  const { data, error } = await supabase
      .from("experiences")
      .select("*")
      .eq("firebase_uid", firebaseUid)
      .order("display_order", { ascending: true })
      .order("start_date", { ascending: false });

  if (error) throw error;

  return (data || []).map(formatExperience);
}

// Criar ou atualizar uma experiência
export async function saveExperience({
                                       experienceId = null,
                                       firebaseUid,
                                       experienceData,
                                     }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  if (!experienceData) {
    throw new Error("Não foram fornecidos dados para guardar.");
  }

  const dataToSave = {
    ...experienceData,
    firebase_uid: firebaseUid,
    updated_at: new Date().toISOString(),
  };

  let result;

  if (experienceId) {
    // Atualizar uma experiência existente
    result = await supabase
        .from("experiences")
        .update(dataToSave)
        .eq("id", experienceId)
        .eq("firebase_uid", firebaseUid)
        .select()
        .single();
  } else {
    // Criar uma nova experiência como rascunho
    result = await supabase
        .from("experiences")
        .insert({
          ...dataToSave,
          status: "RASCUNHO",
        })
        .select()
        .single();
  }

  if (result.error) throw result.error;

  return formatExperience(result.data);
}

// Publicar ou retirar a publicação de uma experiência
export async function updateExperienceStatus({
                                               experienceId,
                                               firebaseUid,
                                               status,
                                             }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  if (!["PUBLICADO", "RASCUNHO"].includes(status)) {
    throw new Error("Estado de publicação inválido.");
  }

  const { data, error } = await supabase
      .from("experiences")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", experienceId)
      .eq("firebase_uid", firebaseUid)
      .select("id")
      .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error("Experiência não encontrada ou sem autorização.");
  }

  return data;
}

// Eliminar uma experiência
export async function deleteExperience({
                                         experienceId,
                                         firebaseUid,
                                       }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  const { data, error } = await supabase
      .from("experiences")
      .delete()
      .eq("id", experienceId)
      .eq("firebase_uid", firebaseUid)
      .select("id, image_path")
      .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error(
        "A experiência não foi encontrada ou não pode ser eliminada."
    );
  }

  return data;
}

// --------------------------------------------------
// SECÇÕES DAS EXPERIÊNCIAS NO CMS
// --------------------------------------------------

// Consultar secções, confirmando a propriedade da experiência
export async function getCMSExperienceSections(
    experienceId,
    firebaseUid
) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  const { data: ownedExperience, error: ownerError } = await supabase
      .from("experiences")
      .select("id")
      .eq("id", experienceId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;

  if (!ownedExperience) {
    throw new Error("Experiência não encontrada ou sem autorização.");
  }

  const { data, error } = await supabase
      .from("experience_sections")
      .select("*")
      .eq("experience_id", experienceId)
      .order("display_order", { ascending: true });

  if (error) throw error;

  return (data || []).map(formatSection);
}

// --------------------------------------------------
// CRIAR OU ATUALIZAR UMA SECÇÃO
// --------------------------------------------------

export async function saveExperienceSection({
                                              sectionId = null,
                                              experienceId,
                                              firebaseUid,
                                              sectionData,
                                              sectionImageFile = null,
                                            }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  // Confirmar propriedade da experiência
  const { data: ownedExperience, error: ownerError } = await supabase
      .from("experiences")
      .select("id")
      .eq("id", experienceId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;

  if (!ownedExperience) {
    throw new Error("Experiência não encontrada ou sem autorização.");
  }

  let existingSection = null;
  let oldImagePaths = [];

  // Se estamos a editar, obter os dados atuais
  if (sectionId) {
    const { data, error } = await supabase
        .from("experience_sections")
        .select("*")
        .eq("id", sectionId)
        .eq("experience_id", experienceId)
        .single();

    if (error) throw error;

    existingSection = data;
    oldImagePaths = getSectionImagePaths(data.content);
  }

  const oldContent = normalizeSectionContent(
      existingSection?.content
  );

  const newContent = normalizeSectionContent(
      sectionData.content
  );

  // Preservar os dados anteriores
  const contentToSave = {
    ...oldContent,
    ...newContent,
  };

  const dataToSave = {
    ...sectionData,
    content: contentToSave,
    experience_id: experienceId,
    updated_at: new Date().toISOString(),
  };

  let savedSection = null;
  let uploadedImagePath = null;
  let createdSection = false;

  try {
    if (sectionId) {
      // Atualizar secção existente
      if (sectionImageFile) {
        uploadedImagePath = await uploadFile({
          bucket: STORAGE_BUCKETS.EXPERIENCES,
          file: sectionImageFile,
          firebaseUid,
          folder: `${experienceId}/sections/${sectionId}`,
          allowedTypes: ["image/jpeg", "image/png", "image/webp"],
          maxSizeMB: 8,
        });

        contentToSave.image_path = uploadedImagePath;

        if (sectionData.section_type === "text_image") {
          contentToSave.image_alt =
              newContent.image_alt || newContent.alt || "";
        } else {
          contentToSave.alt = newContent.alt || "";
        }
      }

      const { data, error } = await supabase
          .from("experience_sections")
          .update({
            ...dataToSave,
            content: contentToSave,
          })
          .eq("id", sectionId)
          .eq("experience_id", experienceId)
          .select()
          .single();

      if (error) throw error;

      savedSection = data;
    } else {
      // Criar primeiro a secção para obter o ID
      const { data, error } = await supabase
          .from("experience_sections")
          .insert(dataToSave)
          .select()
          .single();

      if (error) throw error;

      savedSection = data;
      createdSection = true;

      // Carregar imagem depois de obter o ID
      if (sectionImageFile) {
        uploadedImagePath = await uploadFile({
          bucket: STORAGE_BUCKETS.EXPERIENCES,
          file: sectionImageFile,
          firebaseUid,
          folder: `${experienceId}/sections/${savedSection.id}`,
          allowedTypes: ["image/jpeg", "image/png", "image/webp"],
          maxSizeMB: 8,
        });

        contentToSave.image_path = uploadedImagePath;

        if (sectionData.section_type === "text_image") {
          contentToSave.image_alt =
              newContent.image_alt || newContent.alt || "";
        } else {
          contentToSave.alt = newContent.alt || "";
        }

        const { data: updatedSection, error: updateError } =
            await supabase
                .from("experience_sections")
                .update({
                  content: contentToSave,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", savedSection.id)
                .eq("experience_id", experienceId)
                .select()
                .single();

        if (updateError) throw updateError;

        savedSection = updatedSection;
      }
    }

    // Eliminar imagens antigas apenas depois de guardar a nova referência
    if (uploadedImagePath) {
      const pathsToDelete = oldImagePaths.filter(
          (path) => path !== uploadedImagePath
      );

      await deleteSectionImages(pathsToDelete);
    }

    return formatSection(savedSection);
  } catch (error) {
    // Limpar imagem nova se a operação falhar
    if (uploadedImagePath) {
      await deleteFile(
          STORAGE_BUCKETS.EXPERIENCES,
          uploadedImagePath
      ).catch((cleanupError) => {
        console.warn(
            "Não foi possível limpar a nova imagem da secção:",
            cleanupError
        );
      });
    }

    // Se a criação falhou durante o upload, eliminar a linha criada
    if (createdSection && savedSection?.id) {
      await supabase
          .from("experience_sections")
          .delete()
          .eq("id", savedSection.id)
          .eq("experience_id", experienceId)
          .catch((cleanupError) => {
            console.warn(
                "Não foi possível limpar a secção incompleta:",
                cleanupError
            );
          });
    }

    throw error;
  }
}

// --------------------------------------------------
// ELIMINAR UMA SECÇÃO
// --------------------------------------------------

export async function deleteExperienceSection({
                                                sectionId,
                                                experienceId,
                                                firebaseUid,
                                              }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  const { data: ownedExperience, error: ownerError } = await supabase
      .from("experiences")
      .select("id")
      .eq("id", experienceId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;

  if (!ownedExperience) {
    throw new Error("Experiência não encontrada ou sem autorização.");
  }

  // Obter imagens antes de eliminar a secção
  const { data: section, error: sectionError } = await supabase
      .from("experience_sections")
      .select("id, content")
      .eq("id", sectionId)
      .eq("experience_id", experienceId)
      .single();

  if (sectionError) throw sectionError;

  const imagePaths = getSectionImagePaths(section.content);

  const { error } = await supabase
      .from("experience_sections")
      .delete()
      .eq("id", sectionId)
      .eq("experience_id", experienceId);

  if (error) throw error;

  await deleteSectionImages(imagePaths);

  return true;
}

// --------------------------------------------------
// REORDENAR SECÇÕES
// --------------------------------------------------

export async function moveExperienceSection({
                                              sectionId,
                                              experienceId,
                                              firebaseUid,
                                              direction,
                                            }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  if (!["up", "down"].includes(direction)) {
    throw new Error("Direção de movimento inválida.");
  }

  const { data: experience, error: ownerError } = await supabase
      .from("experiences")
      .select("id")
      .eq("id", experienceId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;

  if (!experience) {
    throw new Error("Experiência não encontrada ou sem autorização.");
  }

  const { data: sections, error } = await supabase
      .from("experience_sections")
      .select("id, display_order")
      .eq("experience_id", experienceId)
      .order("display_order", { ascending: true });

  if (error) throw error;

  const currentIndex = sections.findIndex(
      (section) => section.id === sectionId
  );

  if (currentIndex === -1) {
    throw new Error("Secção não encontrada.");
  }

  const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

  if (targetIndex < 0 || targetIndex >= sections.length) {
    return sections;
  }

  const current = sections[currentIndex];
  const target = sections[targetIndex];

  const currentOrder = current.display_order ?? currentIndex;
  const targetOrder = target.display_order ?? targetIndex;

  const temporaryOrder =
      Math.max(
          ...sections.map((section) => section.display_order ?? 0)
      ) + 1;

  // Libertar temporariamente a posição atual
  const { error: firstError } = await supabase
      .from("experience_sections")
      .update({ display_order: temporaryOrder })
      .eq("id", current.id)
      .eq("experience_id", experienceId);

  if (firstError) throw firstError;

  try {
    // Colocar a secção vizinha na posição atual
    const { error: secondError } = await supabase
        .from("experience_sections")
        .update({ display_order: currentOrder })
        .eq("id", target.id)
        .eq("experience_id", experienceId);

    if (secondError) throw secondError;

    // Colocar a secção original na posição vizinha
    const { error: thirdError } = await supabase
        .from("experience_sections")
        .update({ display_order: targetOrder })
        .eq("id", current.id)
        .eq("experience_id", experienceId);

    if (thirdError) throw thirdError;
  } catch (moveError) {
    // Tentar repor a ordem original
    await supabase
        .from("experience_sections")
        .update({ display_order: currentOrder })
        .eq("id", current.id)
        .eq("experience_id", experienceId);

    await supabase
        .from("experience_sections")
        .update({ display_order: targetOrder })
        .eq("id", target.id)
        .eq("experience_id", experienceId);

    throw moveError;
  }

  return true;
}
