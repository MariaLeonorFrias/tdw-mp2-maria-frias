import { useEffect, useRef } from "react";

import ContentCMS from "../components_shared/ContentCMS";

import ExperiencesHeader from "../components_experiencias/ExperiencesHeader";
import ExperienceTabs from "../components_experiencias/ExperienceTabs";
import ExperienceForm from "../components_experiencias/ExperienceForm";
import ExperienceEditorModal from "../components_experiencias/ExperienceEditorModal";
import ExperienceList from "../components_experiencias/ExperienceList";

import useExperiencesCMS from "../../supabase/hooks/useExperiencesCMS";

import { getPublicUrl, STORAGE_BUCKETS } from "../../supabase/storageService";

import styles from "../cms_css/ProjetosCMS.module.css";

export default function ExperienciasCMS() {
  const cms = useExperiencesCMS();

  // --------------------------------------------------
  // REFERÊNCIAS
  // --------------------------------------------------

  const modalRef = useRef(null);
  const pageRef = useRef(null);
  const closeModalRef = useRef(null);

  // --------------------------------------------------
  // MANTER REFERÊNCIA DA FUNÇÃO DE FECHO
  // --------------------------------------------------

  useEffect(() => {
    closeModalRef.current = cms.handleCancel;
  }, [cms.handleCancel]);

  // --------------------------------------------------
  // GESTÃO DO MODAL, TECLADO E FOCO
  // --------------------------------------------------

  useEffect(() => {
    if (!cms.showForm) return undefined;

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
      modalRef.current?.querySelector(focusableSelector)?.focus();
    }, 50);

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeModalRef.current?.();
        return;
      }

      if (event.key !== "Tab" || !modalRef.current) return;

      const focusableElements = [...modalRef.current.querySelectorAll(focusableSelector)];

      if (!focusableElements.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimeout);

      document.removeEventListener("keydown", handleKeyDown);

      document.body.style.overflow = previousOverflow;
    };
  }, [cms.showForm]);

  // --------------------------------------------------
  // OBTER IMAGEM DA EXPERIÊNCIA
  // --------------------------------------------------

  function getImageUrl(experience) {
    return experience.image_path
      ? getPublicUrl(STORAGE_BUCKETS.EXPERIENCES, experience.image_path)
      : null;
  }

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
  // RENDERIZAÇÃO
  // --------------------------------------------------

  return (
    <ContentCMS
      styles={styles}
      pageRef={pageRef}
      errorMessage={cms.showForm ? "" : cms.errorMessage}
      successMessage={cms.showForm ? "" : cms.successMessage}
      header={
        <ExperiencesHeader
          onNewExperience={cms.handleNewExperience}
          disabled={!cms.firebaseUid || cms.loading}
          showNewButton={!cms.showForm}
        />
      }
      tabs={
        !cms.loading && !cms.showForm ? (
          <ExperienceTabs
            activeStatus={cms.activeStatus}
            onChange={cms.setActiveStatus}
            publishedCount={cms.publishedExperiences.length}
            draftCount={cms.draftExperiences.length}
          />
        ) : null
      }
    >
      <>
        {cms.loading ? (
          <div className={styles.loadingState}>A carregar experiências...</div>
        ) : cms.showForm ? (
          <ExperienceEditorModal
            styles={styles}
            show={cms.showForm}
            editingId={cms.editingId}
            errorMessage={cms.errorMessage}
            successMessage={cms.successMessage}
            modalRef={modalRef}
            onClose={cms.handleCancel}
          >
            <ExperienceForm
              styles={styles}
              formData={cms.formData}
              handleSubmit={cms.handleSubmit}
              handleChange={cms.handleChange}
              imagePreview={cms.imagePreview}
              handleRemoveImage={cms.handleRemoveImage}
              handleImageChange={cms.handleImageChange}
              editingId={cms.editingId}
              sections={cms.sections}
              loadingSections={cms.loadingSections}
              saving={cms.saving}
              savingSections={cms.savingSections}
              handleAddSection={cms.handleAddSection}
              handleChangeSection={cms.handleChangeSection}
              handleDeleteSection={cms.handleDeleteSection}
              handleMoveSection={cms.handleMoveSection}
              handleCancel={cms.handleCancel}
            />
          </ExperienceEditorModal>
        ) : (
          <ExperienceList
            experiences={cms.visibleExperiences}
            styles={styles}
            activeStatus={cms.activeStatus}
            onNewExperience={cms.handleNewExperience}
            onEditExperience={cms.handleEditExperience}
            onTogglePublication={cms.handleTogglePublication}
            onDeleteExperience={cms.handleDeleteExperience}
            actionExperienceId={cms.actionExperienceId}
            getImageUrl={getImageUrl}
            disabled={!cms.firebaseUid}
          />
        )}
      </>
    </ContentCMS>
  );
}
