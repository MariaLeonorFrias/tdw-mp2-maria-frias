export default function ExperienceCard({
  experience,
  styles,
  isProcessing,
  onEdit,
  onTogglePublication,
  onDelete,
  imageUrl,
}) {
  const isPublished = experience.status === "PUBLICADO";

  return (
    <article className={styles.projectCard}>
      {/* Imagem */}
      <div className={styles.cover}>
        {imageUrl ? (
          <img src={imageUrl} alt={`Imagem de ${experience.organization}`} loading="lazy" />
        ) : (
          <div className={styles.coverPlaceholder}>Sem imagem</div>
        )}
      </div>

      {/* Informação da experiência */}
      <div className={styles.projectInfo}>
        <div className={styles.projectMeta}>
          <span>{experience.type === "ACADEMICA" ? "Académica" : "Profissional"}</span>

          {experience.location && (
            <>
              <span className={styles.metaSeparator}>·</span>
              <span>{experience.location}</span>
            </>
          )}
        </div>

        <h3 className={styles.projectTitle}>{experience.title}</h3>

        <p className={styles.projectDescription}>{experience.organization}</p>

        <p className={styles.projectDescription}>
          {experience.start_date || "Data não definida"}
          {" — "}
          {experience.is_current ? "Atual" : experience.end_date || "Sem data de conclusão"}
        </p>

        {experience.description && (
          <p className={styles.projectDescription}>{experience.description}</p>
        )}
      </div>

      {/* Estado e ações */}
      <div className={styles.projectFooter}>
        <span className={styles.status}>
          <span className={`${styles.statusDot} ${!isPublished ? styles.draftDot : ""}`} />

          {isPublished ? "Publicado" : "Rascunho"}
        </span>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.actionButton}
            onClick={onEdit}
            disabled={isProcessing}
          >
            Editar
          </button>

          <button
            type="button"
            className={styles.actionButton}
            onClick={onTogglePublication}
            disabled={isProcessing}
          >
            {isProcessing ? "A atualizar..." : isPublished ? "Retirar" : "Publicar"}
          </button>

          <button
            type="button"
            className={`${styles.actionButton} ${styles.deleteButton}`}
            onClick={onDelete}
            disabled={isProcessing}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  );
}
