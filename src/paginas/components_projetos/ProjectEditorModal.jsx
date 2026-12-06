
export default function ProjectEditorModal({
                                               styles,
                                               show,
                                               editingId,
                                               errorMessage,
                                               successMessage,
                                               modalRef,
                                               onClose,
                                               children,
                                           }) {
    if (!show) return null;

    return (
        <div
            className={styles.modalOverlay}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                className={styles.modal}
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-modal-title"
                tabIndex={-1}
                ref={modalRef}
            >
                <header className={styles.modalHeader}>
                    <div>
                        <p className={styles.eyebrow}>
                            {editingId ? "Editar projeto" : "Novo projeto"}
                        </p>

                        <h2
                            id="project-modal-title"
                            className={styles.modalTitle}
                        >
                            {editingId
                                ? "Gerir projeto"
                                : "Criar projeto"}
                        </h2>
                    </div>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={onClose}
                        aria-label="Fechar editor"
                    >
                        ×
                    </button>
                </header>

                {(errorMessage || successMessage) && (
                    <div className={styles.modalMessages}>
                        {errorMessage && (
                            <div
                                className={styles.errorMessage}
                                role="alert"
                            >
                                {errorMessage}
                            </div>
                        )}

                        {successMessage && (
                            <div
                                className={styles.successMessage}
                                role="status"
                            >
                                {successMessage}
                            </div>
                        )}
                    </div>
                )}

                {children}
            </section>
        </div>
    );
}
