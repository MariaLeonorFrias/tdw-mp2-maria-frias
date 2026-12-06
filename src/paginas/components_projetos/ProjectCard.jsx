
function ProjectCard({
                         project,
                         styles,
                         onEdit,
                         onManageContent,
                         onTogglePublication,
                         onDelete,
                         isBusy = false,
                     }) {
    const isPublished = project.status === "PUBLICADO";

    const coverUrl =
        project.cover_image_url ||
        (project.cover_image?.startsWith("http")
            ? project.cover_image
            : "");

    return (
        <article className={styles.projectCard}>
            {/* Imagem de capa */}
            <div className={styles.cover}>
                {coverUrl ? (
                    <img
                        src={coverUrl}
                        alt={`Capa do projeto ${project.title}`}
                        loading="lazy"
                    />
                ) : (
                    <div className={styles.coverPlaceholder}>
                        Sem imagem de capa
                    </div>
                )}
            </div>

            {/* Informação do projeto */}
            <div className={styles.projectInfo}>
                <div className={styles.projectMeta}>
                    {project.category && (
                        <span>{project.category}</span>
                    )}

                    {project.category && project.year && (
                        <span className={styles.metaSeparator}>·</span>
                    )}

                    {project.year && (
                        <span>{project.year}</span>
                    )}

                    {project.featured && (
                        <>
                            <span className={styles.metaSeparator}>·</span>
                            <span>Em destaque</span>
                        </>
                    )}
                </div>

                <h3 className={styles.projectTitle}>
                    {project.title}
                </h3>

                {project.short_description && (
                    <p className={styles.projectDescription}>
                        {project.short_description}
                    </p>
                )}
            </div>

            {/* Estado e ações */}
            <div className={styles.projectFooter}>
        <span className={styles.status}>
          <span
              className={`${styles.statusDot} ${
                  !isPublished ? styles.draftDot : ""
              }`}
          />

            {isPublished ? "Publicado" : "Rascunho"}
        </span>

                <div className={styles.actions}>


                    <button
                        type="button"
                        className={styles.actionButton}
                        onClick={() => onEdit(project)}
                        disabled={isBusy}
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        className={styles.actionButton}
                        onClick={() => onTogglePublication(project)}
                        disabled={isBusy}
                    >
                        {isBusy
                            ? "A atualizar..."
                            : isPublished
                                ? "Retirar"
                                : "Publicar"}
                    </button>

                    <button
                        type="button"
                        className={`${styles.actionButton} ${styles.deleteButton}`}
                        onClick={() => onDelete(project)}
                        disabled={isBusy}
                    >
                        Eliminar
                    </button>
                </div>
            </div>
        </article>
    );
}

export default ProjectCard;
