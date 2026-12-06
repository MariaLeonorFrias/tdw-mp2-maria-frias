
function ProjectsEmptyState({
                                styles,
                                activeStatus,
                                onNewProject,
                            }) {
    const isPublished = activeStatus === "PUBLICADO";

    return (
        <div className={styles.emptyState}>
            <h3 className={styles.emptyTitle}>
                {isPublished
                    ? "Ainda não tens projetos publicados"
                    : "Não tens projetos em rascunho"}
            </h3>

            <p className={styles.emptyDescription}>
                {isPublished
                    ? "Quando publicares um projeto, este aparecerá aqui."
                    : "Os projetos que guardares sem publicar aparecerão aqui."}
            </p>

            {!isPublished && (
                <button
                    type="button"
                    onClick={onNewProject}
                    className={styles.primaryButton}
                >
                    + Criar projeto
                </button>
            )}
        </div>
    );
}

export default ProjectsEmptyState;
