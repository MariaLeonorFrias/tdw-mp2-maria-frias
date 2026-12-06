
export default function ProjectForm({
                                        styles,
                                        formData,
                                        onChange,
                                        onCoverChange,
                                        selectedCover,
                                        coverPreviewUrl,
                                        onSubmit,
                                        onClose,
                                        saving,
                                        isEditing,
                                        children,
                                    }) {
    return (
        <form onSubmit={onSubmit} className={styles.formBody}>

            {/* 01 — INFORMAÇÃO GERAL */}
            <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                    <div>
                        <p className={styles.eyebrow}>01 — Identificação</p>
                        <h3 className={styles.editorSectionTitle}>
                            Informação geral
                        </h3>
                        <p className={styles.editorSectionDescription}>
                            Define os dados principais que identificam e apresentam o projeto.
                        </p>
                    </div>
                </div>

                <div className={styles.fieldGrid}>
                    <div className={`${styles.field} ${styles.fieldWide}`}>
                        <label htmlFor="project-title">Título *</label>
                        <input
                            id="project-title"
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={onChange}
                            placeholder="Nome do projeto"
                            required
                            className={styles.input}
                        />
                    </div>

                    <div className={`${styles.field} ${styles.fieldWide}`}>
                        <label htmlFor="project-slug">Slug *</label>
                        <input
                            id="project-slug"
                            type="text"
                            name="slug"
                            value={formData.slug}
                            onChange={onChange}
                            placeholder="nome-do-projeto"
                            required
                            className={styles.input}
                        />
                        <p className={styles.helpText}>
                            Identificador utilizado no endereço do projeto.
                        </p>
                    </div>

                    <div className={`${styles.field} ${styles.fieldWide}`}>
                        <label htmlFor="project-description">
                            Descrição breve
                        </label>
                        <textarea
                            id="project-description"
                            name="short_description"
                            value={formData.short_description}
                            onChange={onChange}
                            placeholder="Apresenta resumidamente o projeto..."
                            rows={3}
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="project-category">Categoria</label>
                        <input
                            id="project-category"
                            type="text"
                            name="category"
                            value={formData.category}
                            onChange={onChange}
                            placeholder="Ex.: UX/UI Design"
                            className={styles.input}
                        />
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="project-year">Ano</label>
                        <input
                            id="project-year"
                            type="number"
                            name="year"
                            value={formData.year}
                            onChange={onChange}
                            placeholder="2026"
                            className={styles.input}
                        />
                    </div>
                </div>
            </section>

            {/* 02 — IMAGEM */}
            <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                    <div>
                        <p className={styles.eyebrow}>02 — Visual</p>
                        <h3 className={styles.editorSectionTitle}>
                            Imagem de capa
                        </h3>
                        <p className={styles.editorSectionDescription}>
                            Adiciona uma imagem representativa para identificar o projeto no portefólio.
                        </p>
                    </div>
                </div>

                <div className={styles.field}>
                    {coverPreviewUrl && (
                        <div className={styles.coverPreview}>
                            <img
                                src={coverPreviewUrl}
                                alt="Pré-visualização da capa"
                            />
                        </div>
                    )}

                    <input
                        id="project-cover"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={onCoverChange}
                        className={styles.fileInput}
                    />

                    <p className={styles.helpText}>
                        JPG, PNG ou WebP. Máximo de 8 MB.
                        {selectedCover
                            ? ` Ficheiro selecionado: ${selectedCover.name}`
                            : " Podes adicionar ou substituir a imagem sempre que editares o projeto."}
                    </p>
                </div>
            </section>

            {/* 03 — TECNOLOGIAS */}
            <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                    <div>
                        <p className={styles.eyebrow}>03 — Desenvolvimento</p>
                        <h3 className={styles.editorSectionTitle}>
                            Tecnologias
                        </h3>
                        <p className={styles.editorSectionDescription}>
                            Identifica as ferramentas e tecnologias utilizadas no desenvolvimento do projeto.
                        </p>
                    </div>
                </div>

                <div className={styles.field}>
                    <label htmlFor="project-technologies">
                        Tecnologias utilizadas
                    </label>
                    <input
                        id="project-technologies"
                        type="text"
                        name="technologies"
                        value={formData.technologies}
                        onChange={onChange}
                        placeholder="React, Figma, Supabase..."
                        className={styles.input}
                    />
                    <p className={styles.helpText}>
                        Separa as tecnologias por vírgulas.
                    </p>
                </div>
            </section>

            {/* 04 — LIGAÇÕES */}
            <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                    <div>
                        <p className={styles.eyebrow}>04 — Recursos externos</p>
                        <h3 className={styles.editorSectionTitle}>
                            Ligações
                        </h3>
                        <p className={styles.editorSectionDescription}>
                            Disponibiliza os endereços onde o projeto pode ser consultado.
                        </p>
                    </div>
                </div>

                <div className={styles.fieldGrid}>
                    <div className={`${styles.field} ${styles.fieldWide}`}>
                        <label htmlFor="project-url">Link do projeto</label>
                        <input
                            id="project-url"
                            type="url"
                            name="project_url"
                            value={formData.project_url}
                            onChange={onChange}
                            placeholder="https://..."
                            className={styles.input}
                        />
                    </div>

                    <div className={`${styles.field} ${styles.fieldWide}`}>
                        <label htmlFor="project-github">
                            Repositório GitHub
                        </label>
                        <input
                            id="project-github"
                            type="url"
                            name="github_repo_url"
                            value={formData.github_repo_url}
                            onChange={onChange}
                            placeholder="https://github.com/..."
                            className={styles.input}
                        />
                    </div>
                </div>
            </section>

            {/* 05 — DESTAQUE */}
            <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                    <div>
                        <p className={styles.eyebrow}>05 — Portefólio</p>
                        <h3 className={styles.editorSectionTitle}>
                            Destaque
                        </h3>
                        <p className={styles.editorSectionDescription}>
                            Escolhe se pretendes dar maior visibilidade a este projeto no portefólio.
                        </p>
                    </div>
                </div>

                <div className={styles.field}>
                    <label className={styles.checkboxField}>
                        <input
                            type="checkbox"
                            name="featured"
                            checked={Boolean(formData.featured)}
                            onChange={onChange}
                        />
                        <span>Destacar este projeto no portefólio</span>
                    </label>
                </div>
            </section>

            {/* 06 — CONTEÚDO DO PROJETO */}
            <section className={styles.editorSection}>
                <div className={styles.editorSectionHeader}>
                    <div>
                        <p className={styles.eyebrow}>06 — Conteúdo</p>
                        <h3 className={styles.editorSectionTitle}>
                            Estrutura do projeto
                        </h3>
                        <p className={styles.editorSectionDescription}>
                            Organiza o conteúdo em secções para construir a página de detalhe do projeto.
                        </p>
                    </div>
                </div>

                {children}
            </section>

            {/* AÇÕES */}
            <footer className={styles.formActions}>
                <button
                    type="button"
                    onClick={onClose}
                    className={styles.secondaryButton}
                    disabled={saving}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={saving}
                >
                    {saving
                        ? "A guardar..."
                        : isEditing
                            ? "Guardar alterações"
                            : "Criar projeto"}
                </button>
            </footer>
        </form>
    );
}
