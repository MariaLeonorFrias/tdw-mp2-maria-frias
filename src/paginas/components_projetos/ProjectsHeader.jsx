

function ProjectsHeader({ styles, onNewProject, disabled = false }) {
    return (
        <header className={styles.header}>
            <div>
                <h1 className={styles.title}>Projetos</h1>
                <p className={styles.description}>
                    Gere e atualiza os projetos do teu portefólio.
                </p>
            </div>

            <button
                type="button"
                onClick={onNewProject}
                disabled={disabled}
                className={styles.primaryButton}
            >
                + Novo projeto
            </button>
        </header>
    );
}

export default ProjectsHeader;
