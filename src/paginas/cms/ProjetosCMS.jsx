import { useEffect, useRef, useState } from "react";

import styles from "../cms_css/ProjetosCMS.module.css";

import {
  getPublicUrl,
  STORAGE_BUCKETS,
} from "../../supabase/storageService";

import ProjectsHeader from "../components_projetos/ProjectsHeader";
import ProjectTabs from "../components_projetos/ProjectTabs";
import ProjectGrid from "../components_projetos/ProjectGrid";
import ProjectsEmptyState from "../components_projetos/ProjectsEmptyState";
import ProjectEditorModal from "../components_projetos/ProjectEditorModal";
import ProjectForm from "../components_projetos/ProjectForm";
import ProjectSectionsEditor from "../components_projetos/ProjectSectionsEditor";
import ContentCMS from "../components_shared/ContentCMS";

import useProjectsCMS from "../components_projetos/useProjectsCMS";

// --------------------------------------------------
// CONFIGURAÇÃO DO PROJETO
// --------------------------------------------------

const emptyProject = {
  title: "",
  slug: "",
  short_description: "",
  category: "",
  year: new Date().getFullYear(),
  cover_image: "",
  technologies: "",
  project_url: "",
  github_repo_url: "",
  featured: false,
  featured_order: 0,
};

// --------------------------------------------------
// FUNÇÕES AUXILIARES
// --------------------------------------------------

function createSlug(value) {
  return value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
}

function createSectionId() {
  return `new-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 9)}`;
}

function getProjectFormData(project) {
  return {
    title: project.title || "",
    slug: project.slug || "",
    short_description: project.short_description || "",
    category: project.category || "",
    year: project.year || "",
    cover_image: project.cover_image || "",
    technologies: Array.isArray(project.technologies)
        ? project.technologies.join(", ")
        : project.technologies || "",
    project_url: project.project_url || "",
    github_repo_url: project.github_repo_url || "",
    featured: Boolean(project.featured),
    featured_order: project.featured_order ?? 0,
  };
}

function normalizeSectionForEditor(section) {
  const content = section.content || {};

  return {
    id: section.id,
    isNew: false,
    title: section.title || "",
    section_type: section.section_type || "text",

    content: {
      ...content,
      text: content.text || "",
      alt: content.alt || content.image_alt || "",
      image_alt: content.image_alt || content.alt || "",
      caption: content.caption || "",
    },

    display_order: section.display_order ?? 0,

    image_url: content.image_url || "",
    imageFile: null,
    imagePreview: content.image_url || "",
  };
}

function getSectionsSnapshot(sections) {
  return JSON.stringify(
      sections.map((section) => ({
        id: section.id,
        title: section.title,
        section_type: section.section_type,
        content: section.content,
        display_order: section.display_order,

        imageFile: section.imageFile
            ? {
              name: section.imageFile.name,
              size: section.imageFile.size,
              lastModified: section.imageFile.lastModified,
            }
            : null,
      }))
  );
}

// --------------------------------------------------
// COMPONENTE PRINCIPAL
// --------------------------------------------------

export default function ProjetosCMS() {
  const {
    firebaseUid,
    projects,
    loading,
    loadingSections,
    saving,
    actionProjectId,
    errorMessage,
    successMessage,

    setErrorMessage,
    clearMessages,

    loadSections,
    handleSaveProject,
    handleTogglePublication: togglePublication,
    handleDeleteProject,
    handleSaveSection,
    handleDeleteSection: handleDeleteSectionAction,
  } = useProjectsCMS();

  // --------------------------------------------------
  // ESTADO DA PÁGINA
  // --------------------------------------------------

  const [activeStatus, setActiveStatus] = useState("PUBLICADO");

  // --------------------------------------------------
  // ESTADO DO EDITOR
  // --------------------------------------------------

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyProject);

  // --------------------------------------------------
  // IMAGEM DE CAPA
  // --------------------------------------------------

  const [selectedCover, setSelectedCover] = useState(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState("");

  // --------------------------------------------------
  // SECÇÕES MODULARES
  // --------------------------------------------------

  const [draftSections, setDraftSections] = useState([]);
  const [originalSections, setOriginalSections] = useState([]);

  // --------------------------------------------------
  // REFERÊNCIAS
  // --------------------------------------------------

  const modalRef = useRef(null);
  const pageRef = useRef(null);
  const returnFocusRef = useRef(null);

  const projectSnapshotRef = useRef(null);
  const originalSectionsRef = useRef([]);
  const closeModalRef = useRef(null);

  // --------------------------------------------------
  // PROJETOS PUBLICADOS E RASCUNHOS
  // --------------------------------------------------

  const publishedProjects = projects.filter(
      (project) => project.status === "PUBLICADO"
  );

  const draftProjects = projects.filter(
      (project) =>
          !project.status || project.status === "RASCUNHO"
  );

  const visibleProjects =
      activeStatus === "PUBLICADO"
          ? publishedProjects
          : draftProjects;
  // --------------------------------------------------
  // LIMPAR BLOCOS DO EDITOR
  // --------------------------------------------------

  function resetDraftSections() {
    draftSections.forEach((section) => {
      if (section.imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(section.imagePreview);
      }
    });

    setDraftSections([]);
    setOriginalSections([]);
    originalSectionsRef.current = [];
  }

  // --------------------------------------------------
  // CRIAR PROJETO
  // --------------------------------------------------

  function handleNewProject() {
    clearMessages();

    returnFocusRef.current = document.activeElement;

    const initialData = {
      ...emptyProject,
      featured_order: projects.length,
    };

    setFormData(initialData);
    setEditingId(null);

    resetDraftSections();

    setActiveStatus("RASCUNHO");

    projectSnapshotRef.current = JSON.stringify(initialData);

    setShowForm(true);
  }

  // --------------------------------------------------
  // CARREGAR PROJETO PARA EDIÇÃO
  // --------------------------------------------------

  async function handleEditProject(project) {
    clearMessages();

    returnFocusRef.current = document.activeElement;

    const projectData = getProjectFormData(project);

    setFormData(projectData);
    setEditingId(project.id);

    resetDraftSections();

    projectSnapshotRef.current = JSON.stringify(projectData);

    setShowForm(true);

    try {
      const loadedSections = await loadSections(project.id);

      const normalizedSections = (loadedSections || [])
          .map(normalizeSectionForEditor)
          .sort(
              (a, b) =>
                  (a.display_order ?? 0) -
                  (b.display_order ?? 0)
          );

      setDraftSections(normalizedSections);
      setOriginalSections(normalizedSections);

      originalSectionsRef.current = normalizedSections;
    } catch (error) {
      console.error("Erro ao carregar secções:", error);
    }
  }

  // --------------------------------------------------
  // ALTERAR DADOS DO PROJETO
  // --------------------------------------------------

  function handleProjectChange(event) {
    const {name, value, type, checked} = event.target;

    setFormData((previous) => {
      const updatedData = {
        ...previous,
        [name]: type === "checkbox" ? checked : value,
      };

      if (name === "title" && !editingId) {
        updatedData.slug = createSlug(value);
      }

      return updatedData;
    });
  }

  // --------------------------------------------------
  // SELECIONAR IMAGEM DE CAPA
  // --------------------------------------------------

  function handleCoverChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const acceptedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!acceptedTypes.includes(file.type)) {
      setErrorMessage(
          "Seleciona uma imagem JPG, PNG ou WEBP."
      );

      event.target.value = "";
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage(
          "A imagem não pode ultrapassar 8 MB."
      );

      event.target.value = "";
      return;
    }

    clearMessages();
    setSelectedCover(file);
    event.target.value = "";
  }

  // --------------------------------------------------
  // PRÉ-VISUALIZAÇÃO DA CAPA
  // --------------------------------------------------

  useEffect(() => {
    if (selectedCover) {
      const objectUrl = URL.createObjectURL(selectedCover);

      setCoverPreviewUrl(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }

    if (!formData.cover_image) {
      setCoverPreviewUrl("");
      return;
    }

    if (formData.cover_image.startsWith("http")) {
      setCoverPreviewUrl(formData.cover_image);
      return;
    }

    const publicUrl = getPublicUrl(
        STORAGE_BUCKETS.PROJECTS,
        formData.cover_image
    );

    setCoverPreviewUrl(publicUrl || "");
  }, [selectedCover, formData.cover_image]);

  // --------------------------------------------------
  // ADICIONAR BLOCO
  // --------------------------------------------------

  function handleAddSection(type) {
    const newSection = {
      id: createSectionId(),
      isNew: true,

      title: "",
      section_type: type,

      content: {
        text: "",
        alt: "",
        image_alt: "",
        caption: "",
      },

      display_order: draftSections.length,

      image_url: "",
      imageFile: null,
      imagePreview: "",
    };

    setDraftSections((previous) => [
      ...previous,
      newSection,
    ]);
  }

  // --------------------------------------------------
  // ATUALIZAR BLOCO
  // --------------------------------------------------

  function handleChangeSection(sectionId, changes) {
    setDraftSections((previous) =>
        previous.map((section) => {
          if (section.id !== sectionId) {
            return section;
          }

          return {
            ...section,
            ...changes,

            content: changes.content
                ? {
                  ...section.content,
                  ...changes.content,
                }
                : section.content,
          };
        })
    );
  }

  // --------------------------------------------------
  // ELIMINAR BLOCO LOCALMENTE
  // --------------------------------------------------

  function handleDeleteSection(sectionId) {
    const section = draftSections.find(
        (item) => item.id === sectionId
    );

    if (section?.imagePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(section.imagePreview);
    }

    setDraftSections((previous) =>
        previous
            .filter((section) => section.id !== sectionId)
            .map((section, index) => ({
              ...section,
              display_order: index,
            }))
    );
  }

  // --------------------------------------------------
  // REORDENAR BLOCOS LOCALMENTE
  // --------------------------------------------------

  function handleMoveSection(sectionId, direction) {
    setDraftSections((previous) => {
      const ordered = [...previous].sort(
          (a, b) =>
              (a.display_order ?? 0) -
              (b.display_order ?? 0)
      );

      const currentIndex = ordered.findIndex(
          (section) => section.id === sectionId
      );

      const targetIndex =
          direction === "up"
              ? currentIndex - 1
              : currentIndex + 1;

      if (
          currentIndex === -1 ||
          targetIndex < 0 ||
          targetIndex >= ordered.length
      ) {
        return previous;
      }

      const [movedSection] = ordered.splice(
          currentIndex,
          1
      );

      ordered.splice(targetIndex, 0, movedSection);

      return ordered.map((section, index) => ({
        ...section,
        display_order: index,
      }));
    });
  }

  // --------------------------------------------------
  // GUARDAR PROJETO E SECÇÕES
  // --------------------------------------------------

  async function handleProjectSubmit(event) {
    event.preventDefault();
    clearMessages();

    if (!formData.title.trim()) {
      setErrorMessage("O título do projeto é obrigatório.");
      return;
    }

    if (!formData.slug.trim()) {
      setErrorMessage("O slug do projeto é obrigatório.");
      return;
    }

    if (!firebaseUid) {
      setErrorMessage(
          "Não foi possível identificar o utilizador autenticado."
      );
      return;
    }

    // Validar os blocos
    for (const section of draftSections) {
      if (!section.title.trim()) {
        setErrorMessage(
            "Todas as secções precisam de um título."
        );
        return;
      }

      const needsImage =
          section.section_type === "image" ||
          section.section_type === "text_image";

      if (
          needsImage &&
          !section.imageFile &&
          !section.image_url
      ) {
        setErrorMessage(
            `A secção "${section.title}" precisa de uma imagem.`
        );
        return;
      }

      if (
          (section.section_type === "text" ||
              section.section_type === "text_image") &&
          !section.content?.text?.trim()
      ) {
        setErrorMessage(
            `Preenche o texto da secção "${section.title}".`
        );
        return;
      }
    }

    const projectData = {
      title: formData.title.trim(),
      slug: formData.slug.trim(),
      short_description: formData.short_description.trim(),
      category: formData.category.trim(),

      year: formData.year
          ? Number(formData.year)
          : null,

      technologies: formData.technologies
          .split(",")
          .map((technology) => technology.trim())
          .filter(Boolean),

      project_url: formData.project_url.trim(),
      github_repo_url: formData.github_repo_url.trim(),

      featured: Boolean(formData.featured),
      featured_order: Number(formData.featured_order) || 0,
    };

    const originalSectionsBeforeSave = [
      ...originalSectionsRef.current,
    ];

    try {
      // 1. Guardar os dados gerais
      const savedProject = await handleSaveProject({
        projectId: editingId,
        projectData,
        coverFile: selectedCover,
      });

      if (!savedProject?.id) {
        throw new Error(
            "Não foi possível obter o projeto guardado."
        );
      }

      const updatedFormData = {
        ...formData,
        cover_image: savedProject.cover_image || "",
      };

      setFormData(updatedFormData);
      setSelectedCover(null);
      setEditingId(savedProject.id);

      projectSnapshotRef.current = JSON.stringify(updatedFormData);

      // 2. Ordenar os blocos
      const orderedSections = [...draftSections].sort(
          (a, b) =>
              (a.display_order ?? 0) -
              (b.display_order ?? 0)
      );

      const syncedSections = [];

      // 3. Guardar cada bloco
      for (let index = 0; index < orderedSections.length; index++) {
        const section = orderedSections[index];

        const sectionData = {
          title: section.title.trim(),
          section_type: section.section_type,

          content: {
            ...section.content,

            // Não transportar referências de imagem antigas
            // para secções que já não utilizam imagens.
            ...(section.section_type === "text"
                ? {
                  alt: "",
                  image_alt: "",
                  caption: "",
                }
                : {}),
          },

          display_order: index,
        };

        const savedSection = await handleSaveSection({
          sectionId: section.isNew ? null : section.id,
          projectId: savedProject.id,
          sectionData,
          sectionImageFile: section.imageFile || null,
        });

        if (!savedSection?.id) {
          throw new Error(
              `Não foi possível guardar a secção "${section.title}".`
          );
        }

        const savedContent = savedSection.content || {};

        const syncedSection = {
          ...section,
          id: savedSection.id,
          isNew: false,
          imageFile: null,

          image_url:
              savedContent.image_url ||
              section.image_url ||
              "",

          imagePreview:
              savedContent.image_url ||
              section.imagePreview ||
              "",
        };

        syncedSections.push(syncedSection);

        // Atualizar imediatamente o ID de um bloco novo
        setDraftSections((previous) =>
            previous.map((item) =>
                item.id === section.id
                    ? syncedSection
                    : item
            )
        );
      }

      // 4. Identificar secções eliminadas
      const remainingIds = new Set(
          syncedSections.map((section) => section.id)
      );

      const removedSections = originalSectionsBeforeSave.filter(
          (section) => !remainingIds.has(section.id)
      );

      // 5. Eliminar secções removidas no Supabase
      for (const section of removedSections) {
        await handleDeleteSectionAction({
          sectionId: section.id,
          projectId: savedProject.id,
        });
      }

      // 6. Recarregar a versão guardada
      const refreshedSections = await loadSections(savedProject.id);

      const normalizedSections = (refreshedSections || [])
          .map(normalizeSectionForEditor)
          .sort(
              (a, b) =>
                  (a.display_order ?? 0) -
                  (b.display_order ?? 0)
          );

      setDraftSections(normalizedSections);
      setOriginalSections(normalizedSections);
      originalSectionsRef.current = normalizedSections;

    } catch (error) {
      console.error(
          "Erro ao guardar projeto e secções:",
          error
      );

      setErrorMessage(
          error?.message ||
          "Ocorreu um erro ao guardar o projeto e o respetivo conteúdo."
      );
    }
  }

  // --------------------------------------------------
  // VERIFICAR ALTERAÇÕES POR GUARDAR
  // --------------------------------------------------

  function hasUnsavedChanges() {
    const projectChanged =
        projectSnapshotRef.current !== JSON.stringify(formData);

    const sectionsChanged =
        getSectionsSnapshot(draftSections) !==
        getSectionsSnapshot(originalSections);

    return Boolean(
        projectChanged ||
        sectionsChanged ||
        selectedCover
    );
  }

  // --------------------------------------------------
  // FECHAR EDITOR
  // --------------------------------------------------

  function closeProjectModal(force = false) {
    if (!force && hasUnsavedChanges()) {
      const confirmed = window.confirm(
          "Existem alterações que ainda não foram guardadas. Queres sair mesmo assim?"
      );

      if (!confirmed) return;
    }

    resetDraftSections();

    setShowForm(false);
    setEditingId(null);
    setSelectedCover(null);
    setCoverPreviewUrl("");

    clearMessages();

    window.setTimeout(() => {
      returnFocusRef.current?.focus?.();
    }, 0);
  }

  // --------------------------------------------------
  // MANTER REFERÊNCIA DO FECHO DO MODAL
  // --------------------------------------------------

  useEffect(() => {
    closeModalRef.current = closeProjectModal;
  });

  // --------------------------------------------------
  // GESTÃO DO TECLADO E FOCO
  // --------------------------------------------------

  useEffect(() => {
    if (!showForm) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const focusableSelector = [
      "a[href]",
      "button:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      "textarea:not([disabled])",
      '[tabindex]:not([tabindex="-1"])',
    ].join(",");

    const focusTimeout = window.setTimeout(() => {
      const focusableElements =
          modalRef.current?.querySelectorAll(focusableSelector);

      focusableElements?.[0]?.focus();
    }, 50);

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModalRef.current?.();
        return;
      }

      if (event.key !== "Tab" || !modalRef.current) {
        return;
      }

      const focusableElements = [
        ...modalRef.current.querySelectorAll(focusableSelector),
      ];

      if (!focusableElements.length) return;

      const firstElement = focusableElements[0];

      const lastElement =
          focusableElements[focusableElements.length - 1];

      if (
          event.shiftKey &&
          document.activeElement === firstElement
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
          !event.shiftKey &&
          document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimeout);

      document.removeEventListener(
          "keydown",
          handleKeyDown
      );

      document.body.style.overflow = previousOverflow;
    };
  }, [showForm]);

  // --------------------------------------------------
  // ESCONDER SCROLLBAR DA ÁREA PRINCIPAL
  // --------------------------------------------------

  useEffect(() => {
    const mainElement = pageRef.current?.closest("main");

    if (!mainElement) return;

    mainElement.classList.add(styles.scrollbarHidden);

    return () => {
      mainElement.classList.remove(styles.scrollbarHidden);
    };
  }, []);

  // --------------------------------------------------
  // PUBLICAR / RETIRAR PUBLICAÇÃO
  // --------------------------------------------------

  async function handleTogglePublication(project) {
    const nextStatus = await togglePublication(project);

    if (nextStatus) {
      setActiveStatus(nextStatus);
    }
  }

  // --------------------------------------------------
  // RENDERIZAÇÃO
  // --------------------------------------------------

  return (
      <ContentCMS
          styles={styles}
          pageRef={pageRef}
          errorMessage={errorMessage}
          successMessage={successMessage}
          header={
            <ProjectsHeader
                styles={styles}
                onNewProject={handleNewProject}
                disabled={loading || !firebaseUid}
            />
          }
          tabs={
            <ProjectTabs
                styles={styles}
                activeStatus={activeStatus}
                onChange={setActiveStatus}
                publishedCount={publishedProjects.length}
                draftCount={draftProjects.length}
            />
          }
      >
        <>
          {loading ? (
              <div className={styles.loadingState}>
                A carregar projetos...
              </div>
          ) : visibleProjects.length === 0 ? (
              <ProjectsEmptyState
                  styles={styles}
                  activeStatus={activeStatus}
                  onNewProject={handleNewProject}
              />
          ) : (
              <ProjectGrid
                  projects={visibleProjects}
                  styles={styles}
                  onEdit={handleEditProject}
                  onTogglePublication={handleTogglePublication}
                  onDelete={handleDeleteProject}
                  actionProjectId={actionProjectId}
              />
          )}

          <ProjectEditorModal
              styles={styles}
              show={showForm}
              editingId={editingId}
              errorMessage={errorMessage}
              successMessage={successMessage}
              modalRef={modalRef}
              onClose={() => closeProjectModal()}
          >
            <ProjectForm
                styles={styles}
                formData={formData}
                onChange={handleProjectChange}
                onCoverChange={handleCoverChange}
                selectedCover={selectedCover}
                coverPreviewUrl={coverPreviewUrl}
                onSubmit={handleProjectSubmit}
                onClose={() => closeProjectModal()}
                saving={saving}
                isEditing={Boolean(editingId)}
            >
              <ProjectSectionsEditor
                  styles={styles}
                  sections={draftSections}
                  loadingSections={loadingSections}
                  saving={saving}
                  onAddSection={handleAddSection}
                  onChangeSection={handleChangeSection}
                  onDeleteSection={handleDeleteSection}
                  onMoveSection={handleMoveSection}
              />
            </ProjectForm>
          </ProjectEditorModal>
        </>
      </ContentCMS>
  );
}