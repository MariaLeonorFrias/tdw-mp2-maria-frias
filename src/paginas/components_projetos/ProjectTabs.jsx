
function ProjectTabs({
                         styles,
                         activeStatus,
                         onChange,
                         publishedCount,
                         draftCount,
                     }) {
    return (
        <nav
            className={styles.tabs}
            aria-label="Estado dos projetos"
        >
            <button
                type="button"
                onClick={() => onChange("PUBLICADO")}
                className={`${styles.tab} ${
                    activeStatus === "PUBLICADO" ? styles.activeTab : ""
                }`}
                aria-pressed={activeStatus === "PUBLICADO"}
            >
                Publicados
                <span className={styles.tabCount}>
          {publishedCount}
        </span>
            </button>

            <button
                type="button"
                onClick={() => onChange("RASCUNHO")}
                className={`${styles.tab} ${
                    activeStatus === "RASCUNHO" ? styles.activeTab : ""
                }`}
                aria-pressed={activeStatus === "RASCUNHO"}
            >
                Rascunhos
                <span className={styles.tabCount}>
          {draftCount}
        </span>
            </button>
        </nav>
    );
}

export default ProjectTabs;
