
import { supabase } from "../../supabase/supabaseService";
import {
  uploadFile,
  deleteFile,
  getPublicUrl,
  STORAGE_BUCKETS,
} from "../../supabase/storageService";

// --------------------------------------------------
// FUNÇÕES AUXILIARES
// --------------------------------------------------

function formatProject(project) {
  const coverImage = project.cover_image || "";

  return {
    ...project,
    cover_image_url: coverImage
        ? coverImage.startsWith("http")
            ? coverImage
            : getPublicUrl(STORAGE_BUCKETS.PROJECTS, coverImage)
        : null,
  };
}

// Devolve o conteúdo da secção como objeto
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

// Identifica os caminhos de imagens guardados no conteúdo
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

// Acrescenta URLs públicas ao conteúdo, sem perder os caminhos originais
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
          : getPublicUrl(STORAGE_BUCKETS.PROJECTS, imagePath)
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

// Elimina imagens de uma lista de caminhos
async function deleteSectionImages(paths = []) {
  const uniquePaths = [...new Set(paths)];

  for (const path of uniquePaths) {
    await deleteFile(STORAGE_BUCKETS.PROJECTS, path).catch((error) => {
      console.warn("Não foi possível eliminar uma imagem de secção:", error);
    });
  }
}

// --------------------------------------------------
// CONSULTAS DO PORTEFÓLIO PÚBLICO
// --------------------------------------------------

// Consultar projetos publicados
export async function getPublishedProjects() {
  const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("status", "PUBLICADO")
      .order("published_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(formatProject);
}

// Consultar projetos selecionados para a Homepage
export async function getFeaturedProjects(limit = 3) {
  const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("status", "PUBLICADO")
      .eq("featured", true)
      .order("featured_order", {
        ascending: true,
        nullsFirst: false,
      })
      .limit(limit);

  if (error) throw error;

  return (data || []).map(formatProject);
}

// Consultar um projeto pelo slug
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

// Consultar as secções de um projeto público
export async function getProjectSections(projectId) {
  const { data, error } = await supabase
      .from("project_sections")
      .select("*")
      .eq("project_id", projectId)
      .order("display_order", { ascending: true });

  if (error) throw error;

  return (data || []).map(formatSection);
}

// --------------------------------------------------
// CONSULTAS DO CMS
// --------------------------------------------------

// Consultar todos os projetos do utilizador autenticado
export async function getCMSProjects(firebaseUid) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("firebase_uid", firebaseUid)
      .order("created_at", { ascending: false });

  if (error) throw error;

  return (data || []).map(formatProject);
}

// Consultar um projeto do CMS, validando a propriedade
export async function getCMSProject(projectId, firebaseUid) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (error) throw error;

  return formatProject(data);
}

// --------------------------------------------------
// CRIAR E ATUALIZAR PROJETOS
// --------------------------------------------------

export async function saveProject({
                                    projectId = null,
                                    firebaseUid,
                                    projectData,
                                    coverFile = null,
                                  }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  let oldCoverPath = null;
  let uploadedCoverPath = null;

  try {
    // Se estamos a editar, consultar a capa atual
    if (projectId) {
      const { data, error } = await supabase
          .from("projects")
          .select("id, cover_image")
          .eq("id", projectId)
          .eq("firebase_uid", firebaseUid)
          .single();

      if (error) throw error;

      oldCoverPath = data.cover_image || null;
    }

    // Preparar os dados a guardar
    const dataToSave = {
      ...projectData,
      cover_image: oldCoverPath,
      firebase_uid: firebaseUid,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (projectId) {
      result = await supabase
          .from("projects")
          .update(dataToSave)
          .eq("id", projectId)
          .eq("firebase_uid", firebaseUid)
          .select()
          .single();
    } else {
      result = await supabase
          .from("projects")
          .insert({
            ...dataToSave,
            status: "RASCUNHO",
          })
          .select()
          .single();
    }

    if (result.error) throw result.error;

    const savedProject = result.data;
    let finalCoverPath = oldCoverPath;

    // Se foi selecionada uma nova capa, fazer upload
    if (coverFile) {
      uploadedCoverPath = await uploadFile({
        bucket: STORAGE_BUCKETS.PROJECTS,
        file: coverFile,
        firebaseUid,
        folder: `${savedProject.id}/covers`,
        allowedTypes: ["image/jpeg", "image/png", "image/webp"],
        maxSizeMB: 8,
      });

      // Atualizar a referência da capa na tabela
      const { error: imageUpdateError } = await supabase
          .from("projects")
          .update({
            cover_image: uploadedCoverPath,
            updated_at: new Date().toISOString(),
          })
          .eq("id", savedProject.id)
          .eq("firebase_uid", firebaseUid);

      if (imageUpdateError) throw imageUpdateError;

      finalCoverPath = uploadedCoverPath;

      // Só eliminar a capa anterior depois de guardar a nova referência
      if (oldCoverPath && !oldCoverPath.startsWith("http")) {
        await deleteFile(
            STORAGE_BUCKETS.PROJECTS,
            oldCoverPath
        ).catch((error) => {
          console.warn("Não foi possível eliminar a capa anterior:", error);
        });
      }
    }

    return formatProject({
      ...savedProject,
      cover_image: finalCoverPath || "",
    });
  } catch (error) {
    // Se o upload ocorreu mas a atualização falhou,
    // eliminar o ficheiro novo para evitar ficheiros órfãos.
    if (uploadedCoverPath) {
      await deleteFile(
          STORAGE_BUCKETS.PROJECTS,
          uploadedCoverPath
      ).catch((cleanupError) => {
        console.warn("Erro ao limpar a nova capa:", cleanupError);
      });
    }

    throw error;
  }
}

// --------------------------------------------------
// PUBLICAR E RETIRAR PROJETOS
// --------------------------------------------------

export async function updateProjectStatus(
    projectId,
    firebaseUid,
    status
) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  if (!["PUBLICADO", "RASCUNHO"].includes(status)) {
    throw new Error("Estado de publicação inválido.");
  }

  const { data, error } = await supabase
      .from("projects")
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid)
      .select()
      .single();

  if (error) throw error;

  return formatProject(data);
}

// --------------------------------------------------
// ELIMINAR PROJETOS
// --------------------------------------------------

export async function deleteProject(projectId, firebaseUid) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  // Confirmar propriedade e obter a capa
  const { data: project, error: lookupError } = await supabase
      .from("projects")
      .select("id, cover_image")
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (lookupError) throw lookupError;

  // Obter as imagens das secções antes de eliminar o projeto
  const { data: sections, error: sectionsError } = await supabase
      .from("project_sections")
      .select("content")
      .eq("project_id", projectId);

  if (sectionsError) throw sectionsError;

  const sectionImagePaths = (sections || []).flatMap((section) =>
      getSectionImagePaths(section.content)
  );

  // Eliminar o projeto.
  // As secções associadas são eliminadas pela relação ON DELETE CASCADE.
  const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid);

  if (deleteError) throw deleteError;

  // Eliminar a capa do Storage, se existir
  if (project.cover_image && !project.cover_image.startsWith("http")) {
    await deleteFile(
        STORAGE_BUCKETS.PROJECTS,
        project.cover_image
    ).catch((error) => {
      console.warn(
          "O projeto foi eliminado, mas não foi possível eliminar a capa:",
          error
      );
    });
  }

  // Eliminar as imagens das secções
  await deleteSectionImages(sectionImagePaths);

  return true;
}

// --------------------------------------------------
// SECÇÕES DOS PROJETOS NO CMS
// --------------------------------------------------

// Consultar secções, confirmando primeiro a propriedade do projeto
export async function getCMSProjectSections(projectId, firebaseUid) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  const { data: ownedProject, error: ownerError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;

  if (!ownedProject) {
    throw new Error("Projeto não encontrado ou sem autorização.");
  }

  const { data, error } = await supabase
      .from("project_sections")
      .select("*")
      .eq("project_id", projectId)
      .order("display_order", { ascending: true });

  if (error) throw error;

  return (data || []).map(formatSection);
}

// --------------------------------------------------
// CRIAR OU ATUALIZAR UMA SECÇÃO
// --------------------------------------------------

export async function saveProjectSection({
                                           sectionId = null,
                                           projectId,
                                           firebaseUid,
                                           sectionData,
                                           sectionImageFile = null,
                                         }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  // Confirmar propriedade do projeto
  const { data: ownedProject, error: ownerError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;

  if (!ownedProject) {
    throw new Error("Projeto não encontrado ou sem autorização.");
  }

  let existingSection = null;
  let oldImagePaths = [];

  // Se estamos a editar, obter os dados atuais da secção
  if (sectionId) {
    const { data, error } = await supabase
        .from("project_sections")
        .select("*")
        .eq("id", sectionId)
        .eq("project_id", projectId)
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

  // Preservar os dados anteriores, incluindo a imagem,
  // quando não é selecionado um novo ficheiro
  const contentToSave = {
    ...oldContent,
    ...newContent,
  };

  const dataToSave = {
    ...sectionData,
    content: contentToSave,
    project_id: projectId,
    updated_at: new Date().toISOString(),
  };

  let savedSection = null;
  let uploadedImagePath = null;
  let createdSection = false;

  try {
    if (sectionId) {
      // Atualizar secção existente
      if (sectionImageFile) {
        // Primeiro carregar a nova imagem
        uploadedImagePath = await uploadFile({
          bucket: STORAGE_BUCKETS.PROJECTS,
          file: sectionImageFile,
          firebaseUid,
          folder: `${projectId}/sections/${sectionId}`,
          allowedTypes: ["image/jpeg", "image/png", "image/webp"],
          maxSizeMB: 8,
        });

        // Guardar o caminho da imagem no conteúdo
        contentToSave.image_path = uploadedImagePath;

        if (sectionData.section_type === "text_image") {
          contentToSave.image_alt =
              newContent.image_alt || newContent.alt || "";
        } else {
          contentToSave.alt = newContent.alt || "";
        }
      }

      const { data, error } = await supabase
          .from("project_sections")
          .update({
            ...dataToSave,
            content: contentToSave,
          })
          .eq("id", sectionId)
          .eq("project_id", projectId)
          .select()
          .single();

      if (error) throw error;

      savedSection = data;
    } else {
      // Criar primeiro a secção para obter o seu ID
      const { data, error } = await supabase
          .from("project_sections")
          .insert(dataToSave)
          .select()
          .single();

      if (error) throw error;

      savedSection = data;
      createdSection = true;

      // Agora já podemos carregar a imagem na pasta da secção
      if (sectionImageFile) {
        uploadedImagePath = await uploadFile({
          bucket: STORAGE_BUCKETS.PROJECTS,
          file: sectionImageFile,
          firebaseUid,
          folder: `${projectId}/sections/${savedSection.id}`,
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
                .from("project_sections")
                .update({
                  content: contentToSave,
                  updated_at: new Date().toISOString(),
                })
                .eq("id", savedSection.id)
                .eq("project_id", projectId)
                .select()
                .single();

        if (updateError) throw updateError;

        savedSection = updatedSection;
      }
    }

    // Só eliminar as imagens antigas depois de a nova referência
    // estar guardada na base de dados
    if (uploadedImagePath) {
      const pathsToDelete = oldImagePaths.filter(
          (path) => path !== uploadedImagePath
      );

      await deleteSectionImages(pathsToDelete);
    }

    return formatSection(savedSection);
  } catch (error) {
    // Limpar a imagem nova se a operação falhar
    if (uploadedImagePath) {
      await deleteFile(
          STORAGE_BUCKETS.PROJECTS,
          uploadedImagePath
      ).catch((cleanupError) => {
        console.warn(
            "Não foi possível limpar a nova imagem da secção:",
            cleanupError
        );
      });
    }

    // Se a criação da secção falhou durante o upload,
    // eliminar a linha criada para não deixar uma secção incompleta
    if (createdSection && savedSection?.id) {
      await supabase
          .from("project_sections")
          .delete()
          .eq("id", savedSection.id)
          .eq("project_id", projectId)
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

export async function deleteProjectSection({
                                             sectionId,
                                             projectId,
                                             firebaseUid,
                                           }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  // Confirmar propriedade do projeto
  const { data: ownedProject, error: ownerError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;

  if (!ownedProject) {
    throw new Error("Projeto não encontrado ou sem autorização.");
  }

  // Obter os caminhos das imagens antes de eliminar a secção
  const { data: section, error: sectionError } = await supabase
      .from("project_sections")
      .select("id, content")
      .eq("id", sectionId)
      .eq("project_id", projectId)
      .single();

  if (sectionError) throw sectionError;

  const imagePaths = getSectionImagePaths(section.content);

  // Eliminar a secção
  const { error } = await supabase
      .from("project_sections")
      .delete()
      .eq("id", sectionId)
      .eq("project_id", projectId);

  if (error) throw error;

  // Eliminar as imagens associadas
  await deleteSectionImages(imagePaths);

  return true;
}

export async function moveProjectSection({
                                           sectionId,
                                           projectId,
                                           firebaseUid,
                                           direction,
                                         }) {
  if (!firebaseUid) {
    throw new Error("É necessário um utilizador autenticado.");
  }

  if (!["up", "down"].includes(direction)) {
    throw new Error("Direção de movimento inválida.");
  }

  const { data: project, error: ownerError } = await supabase
      .from("projects")
      .select("id")
      .eq("id", projectId)
      .eq("firebase_uid", firebaseUid)
      .single();

  if (ownerError) throw ownerError;
  if (!project) {
    throw new Error("Projeto não encontrado ou sem autorização.");
  }

  const { data: sections, error } = await supabase
      .from("project_sections")
      .select("id, display_order")
      .eq("project_id", projectId)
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
      Math.max(...sections.map((section) => section.display_order ?? 0)) + 1;

  // Primeiro libertar a posição atual.
  const { error: firstError } = await supabase
      .from("project_sections")
      .update({ display_order: temporaryOrder })
      .eq("id", current.id)
      .eq("project_id", projectId);

  if (firstError) throw firstError;

  try {
    // Colocar a secção vizinha na posição atual.
    const { error: secondError } = await supabase
        .from("project_sections")
        .update({ display_order: currentOrder })
        .eq("id", target.id)
        .eq("project_id", projectId);

    if (secondError) throw secondError;

    // Colocar a secção original na posição vizinha.
    const { error: thirdError } = await supabase
        .from("project_sections")
        .update({ display_order: targetOrder })
        .eq("id", current.id)
        .eq("project_id", projectId);

    if (thirdError) throw thirdError;
  } catch (moveError) {
    // Tentar repor a posição original se a troca falhar.
    await supabase
        .from("project_sections")
        .update({ display_order: currentOrder })
        .eq("id", current.id)
        .eq("project_id", projectId);

    await supabase
        .from("project_sections")
        .update({ display_order: targetOrder })
        .eq("id", target.id)
        .eq("project_id", projectId);

    throw moveError;
  }

  return true;
}


