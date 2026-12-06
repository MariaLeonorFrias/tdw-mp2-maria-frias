import { useEffect, useRef } from "react";
import ContentCMS from "../components_shared/ContentCMS";
import ExperiencesHeader from "../components_experiencias/ExperiencesHeader";
import ExperienceTabs from "../components_experiencias/ExperienceTabs";
import ExperienceForm from "../components_experiencias/ExperienceForm";
import ExperienceEditorModal from "../components_experiencias/ExperienceEditorModal";
import ExperienceList from "../components_experiencias/ExperienceList";
import useExperiencesCMS from "../components_experiencias/useExperiencesCMS";

import { getPublicUrl, STORAGE_BUCKETS } from "../../supabase/storageService";
import styles from "../cms_css/ProjetosCMS.module.css";

export default function ExperienciasCMS() {
  const cms = useExperiencesCMS();
  const modalRef = useRef(null);
  const closeModalRef = useRef(null);

  useEffect(() => {
    closeModalRef.current = cms.handleCancel;
  }, [cms.handleCancel]);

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

  function getImageUrl(experience) {
    return experience.image_path
        ? getPublicUrl(STORAGE_BUCKETS.EXPERIENCES, experience.image_path)
        : null;
  }

  return (
      <ContentCMS
          styles={{
            cmsPage: "mx-auto max-w-4xl",
            errorMessage: "mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700",
            successMessage: "mb-5 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700",
          }}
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
        {cms.loading ? (
            <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">
              A carregar experiências...
            </p>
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
      </ContentCMS>
  );
}
