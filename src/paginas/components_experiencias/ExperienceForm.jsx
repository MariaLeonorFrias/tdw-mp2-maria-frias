import ExperienceSectionsEditor from "./ExperiencesSectionsEditor";

export default function ExperienceForm({
  formData,
  handleSubmit,
  handleChange,
  imagePreview,
  handleRemoveImage,
  handleImageChange,
  editingId,
  sections,
  loadingSections,
  saving,
  savingSections,
  handleAddSection,
  handleChangeSection,
  handleDeleteSection,
  handleMoveSection,
  handleCancel,
  styles,
}) {
  return (
    <form onSubmit={handleSubmit} className={styles.formBody}>
      <section className={styles.editorSection}>
        <div className={styles.editorSectionHeader}>
          <div>
            <p className={styles.eyebrow}>01 — Identificação</p>
            <h3 className={styles.editorSectionTitle}>Informação geral</h3>
            <p className={styles.editorSectionDescription}>
              Define os dados principais desta experiência.
            </p>
          </div>
        </div>
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label htmlFor="type">Tipo de experiência</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              className={styles.input}
            >
              <option value="ACADEMICA">Académica</option>
              <option value="PROFISSIONAL">Profissional</option>
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="title">Designação / Cargo</label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              className={styles.input}
              placeholder="Ex.: Mestrado em Comunicação e Tecnologias Web"
              required
            />
          </div>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label htmlFor="organization">Instituição / Organização</label>
            <input
              id="organization"
              name="organization"
              type="text"
              value={formData.organization}
              onChange={handleChange}
              className={styles.input}
              placeholder="Ex.: Universidade de Aveiro"
              required
            />
          </div>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label htmlFor="description">Descrição</label>
            <textarea
              id="description"
              name="description"
              rows={5}
              value={formData.description}
              onChange={handleChange}
              className={styles.input}
              placeholder="Descreve esta experiência..."
            />
          </div>
        </div>
      </section>

      <section className={styles.editorSection}>
        <div className={styles.editorSectionHeader}>
          <div>
            <p className={styles.eyebrow}>02 — Visual</p>
            <h3 className={styles.editorSectionTitle}>Imagem ou logótipo</h3>
            <p className={styles.editorSectionDescription}>
              Adiciona uma imagem associada à experiência.
            </p>
          </div>
        </div>
        {imagePreview ? (
          <div>
            <div className={styles.coverPreview}>
              <img
                src={imagePreview}
                alt="Pré-visualização da experiência"
                style={{ objectFit: "contain" }}
              />
            </div>
            <div className={styles.actions}>
              <label
                htmlFor="experience-image"
                className={styles.secondaryButton}
                style={{ cursor: "pointer" }}
              >
                Substituir imagem
              </label>
              <button type="button" onClick={handleRemoveImage} className={styles.secondaryButton}>
                Remover imagem
              </button>
            </div>
          </div>
        ) : (
          <label
            htmlFor="experience-image"
            className={styles.addSectionButton}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "30px 20px",
              textAlign: "center",
              cursor: "pointer",
            }}
          >
            <strong>Selecionar imagem</strong>
            <span className={styles.helpText}>JPG, PNG ou WEBP · Máximo 5 MB</span>
          </label>
        )}
        <input
          id="experience-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          className="sr-only"
        />
        <p className={styles.helpText}>
          A imagem é opcional. Podes adicioná-la ou alterá-la sempre que editares a experiência.
        </p>
      </section>

      <section className={styles.editorSection}>
        <div className={styles.editorSectionHeader}>
          <div>
            <p className={styles.eyebrow}>03 — Duração</p>
            <h3 className={styles.editorSectionTitle}>Período</h3>
            <p className={styles.editorSectionDescription}>
              Define quando decorreu esta experiência.
            </p>
          </div>
        </div>
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label htmlFor="start_date">Data de início</label>
            <input
              id="start_date"
              name="start_date"
              type="date"
              value={formData.start_date}
              onChange={handleChange}
              className={styles.input}
              required
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="end_date">Data de conclusão</label>
            <input
              id="end_date"
              name="end_date"
              type="date"
              value={formData.end_date}
              onChange={handleChange}
              disabled={formData.is_current}
              min={formData.start_date || undefined}
              className={styles.input}
            />
          </div>
        </div>
        <label className={styles.checkboxField}>
          <input
            type="checkbox"
            name="is_current"
            checked={formData.is_current}
            onChange={handleChange}
          />
          <span>Esta experiência ainda está em curso</span>
        </label>
      </section>

      <section className={styles.editorSection}>
        <div className={styles.editorSectionHeader}>
          <div>
            <p className={styles.eyebrow}>04 — Organização</p>
            <h3 className={styles.editorSectionTitle}>Apresentação</h3>
            <p className={styles.editorSectionDescription}>
              Define a localização e a posição desta experiência.
            </p>
          </div>
        </div>
        <div className={styles.fieldGrid}>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label htmlFor="location">Localização</label>
            <input
              id="location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              className={styles.input}
              placeholder="Ex.: Aveiro, Portugal"
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="display_order">Ordem de apresentação</label>
            <input
              id="display_order"
              name="display_order"
              type="number"
              min="0"
              value={formData.display_order}
              onChange={handleChange}
              className={styles.input}
            />
            <p className={styles.helpText}>Números mais baixos aparecem primeiro.</p>
          </div>
        </div>
      </section>

      <section className={styles.editorSection}>
        <div className={styles.editorSectionHeader}>
          <div>
            <p className={styles.eyebrow}>05 — Conteúdo</p>
            <h3 className={styles.editorSectionTitle}>Conteúdo da experiência</h3>
            <p className={styles.editorSectionDescription}>
              Adiciona blocos de texto e imagem à experiência.
            </p>
          </div>
        </div>
        {editingId ? (
          <ExperienceSectionsEditor
            styles={styles}
            sections={sections}
            loadingSections={loadingSections}
            saving={saving || savingSections}
            onAddSection={handleAddSection}
            onChangeSection={handleChangeSection}
            onDeleteSection={handleDeleteSection}
            onMoveSection={handleMoveSection}
          />
        ) : (
          <p className={styles.helpText}>
            Guarda primeiro a experiência. Depois poderás adicionar secções de texto e imagem.
          </p>
        )}
      </section>

      <div className={styles.formActions}>
        <button
          type="button"
          onClick={handleCancel}
          disabled={saving || savingSections}
          className={styles.secondaryButton}
        >
          Cancelar
        </button>
        <button type="submit" disabled={saving || savingSections} className={styles.primaryButton}>
          {saving || savingSections
            ? "A guardar..."
            : editingId
              ? "Guardar alterações"
              : "Guardar experiência"}
        </button>
      </div>
    </form>
  );
}
