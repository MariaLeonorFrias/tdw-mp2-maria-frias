
import useSobreCMS from "../../supabase/hooks/useSobreCMS";
import styles from "../cms_css/ProjetosCMS.module.css";

function SobreCMS() {
  const {
    firebaseUid,
    profile,
    published,
    formData,
    handleChange,
    selectedImage,
    selectedCV,
    imagePreviewUrl,
    storedImageUrl,
    cvPreviewUrl,
    handleImageChange,
    handleCVChange,
    loading,
    saving,
    loadingFiles,
    errorMessage,
    successMessage,
    handleSubmit,
    handleTogglePublication,
    canPublish,
  } = useSobreCMS();

  const displayedImage = imagePreviewUrl || storedImageUrl;

  return (
      <section className={`${styles.page} ${styles.profilePage}`}>
        {/* CABEÇALHO */}
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Sobre Mim</h1>
            <p className={styles.description}>Gestão de página</p>
          </div>

          {!loading && firebaseUid && (
              <div className="flex flex-col items-start sm:items-end gap-2">
            <span
                className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                    published
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                }`}
            >
              {published ? "Publicado" : "Rascunho"}
            </span>

                {profile?.updated_at && (
                    <span className="text-xs text-gray-400">
                Última atualização:{" "}
                      {new Date(profile.updated_at).toLocaleDateString("pt-PT")}
              </span>
                )}
              </div>
          )}
        </header>

        {loading ? (
            <p className={styles.loading} role="status">
              A carregar os dados do perfil...
            </p>
        ) : (
            <>
              {/* FORMULÁRIO */}
              <form onSubmit={handleSubmit} className={styles.profileForm}>
                {/* 01 — IDENTIFICAÇÃO */}
                <section className={styles.editorSection}>
                  <div className={styles.editorSectionHeader}>
                    <div>
                      <p className={styles.eyebrow}>01 — Identificação</p>
                      <h2 className={styles.editorSectionTitle}>
                        Apresentação profissional
                      </h2>
                      <p className={styles.editorSectionDescription}>
                        Define a identidade e apresentação profissional.
                      </p>
                    </div>
                  </div>

                  <div className={styles.fieldGrid}>
                    <div className={`${styles.field} ${styles.fieldWide}`}>
                      <label htmlFor="full_name">Nome completo</label>
                      <input
                          id="full_name"
                          name="full_name"
                          type="text"
                          autoComplete="name"
                          value={formData.full_name}
                          onChange={handleChange}
                          className={styles.input}
                      />
                    </div>

                    <div className={`${styles.field} ${styles.fieldWide}`}>
                      <label htmlFor="professional_title">
                        Título profissional
                      </label>
                      <input
                          id="professional_title"
                          name="professional_title"
                          type="text"
                          value={formData.professional_title}
                          onChange={handleChange}
                          className={styles.input}
                          placeholder="Ex.: Designer de comunicação"
                      />
                    </div>

                    <div className={`${styles.field} ${styles.fieldWide}`}>
                      <label htmlFor="biography">Biografia</label>
                      <textarea
                          id="biography"
                          name="biography"
                          rows={6}
                          value={formData.biography}
                          onChange={handleChange}
                          className={styles.input}
                          placeholder="Escreve uma breve apresentação profissional."
                      />
                    </div>
                  </div>
                </section>

                {/* 02 — CONTACTO */}
                <section className={styles.editorSection}>
                  <div className={styles.editorSectionHeader}>
                    <div>
                      <p className={styles.eyebrow}>02 — Contacto</p>
                      <h2 className={styles.editorSectionTitle}>
                        Informação de contacto
                      </h2>
                      <p className={styles.editorSectionDescription}>
                        Informação de contacto apresentada no portefólio.
                      </p>
                    </div>
                  </div>

                  <div className={styles.fieldGrid}>
                    <div className={styles.field}>
                      <label htmlFor="location">Localização</label>
                      <input
                          id="location"
                          name="location"
                          type="text"
                          autoComplete="address-level2"
                          value={formData.location}
                          onChange={handleChange}
                          className={styles.input}
                          placeholder="Ex.: Lisboa, Portugal"
                      />
                    </div>

                    <div className={styles.field}>
                      <label htmlFor="email">Email de contacto</label>
                      <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={styles.input}
                          placeholder="nome@exemplo.pt"
                      />
                    </div>
                  </div>
                </section>

                {/* 03 — FICHEIROS */}
                <section className={styles.editorSection}>
                  <div className={styles.editorSectionHeader}>
                    <div>
                      <p className={styles.eyebrow}>03 — Ficheiros</p>
                      <h2 className={styles.editorSectionTitle}>
                        Fotografia e currículo
                      </h2>
                      <p className={styles.editorSectionDescription}>
                        Gere a fotografia de perfil e o currículo.
                      </p>
                    </div>
                  </div>

                  <div className={styles.profileFileGrid}>
                    {/* FOTOGRAFIA */}
                    <div className={styles.field}>
                      <label htmlFor="profile_image">
                        Fotografia de perfil
                      </label>

                      <div className={styles.profileImageRow}>
                        <div className={styles.profileImagePreview}>
                          {displayedImage ? (
                              <img
                                  src={displayedImage}
                                  alt="Pré-visualização do perfil"
                              />
                          ) : (
                              <div className={styles.profileImagePlaceholder}>
                                Sem imagem
                              </div>
                          )}
                        </div>

                        <div className={styles.profileFileControls}>
                          <input
                              id="profile_image"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleImageChange}
                              className={styles.fileInput}
                          />

                          <p className={styles.helpText}>
                            JPG, PNG ou WebP. Máximo 5 MB.
                          </p>

                          {selectedImage && (
                              <p className={styles.uploadName}>
                                Nova imagem selecionada: {selectedImage.name}
                              </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* CURRÍCULO */}
                    <div className={styles.field}>
                      <label htmlFor="cv_file">Curriculum Vitae</label>

                      {formData.cv_url && (
                          <div className={styles.documentCard}>
                      <span className={styles.documentIcon} aria-hidden="true">
                        PDF
                      </span>

                            <div className={styles.documentInfo}>
                              <p className={styles.documentStatus}>CV guardado</p>
                              <p className={styles.documentName}>
                                {formData.cv_url.split("/").pop()}
                              </p>
                            </div>

                            {cvPreviewUrl && (
                                <a
                                    href={cvPreviewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.documentLink}
                                >
                                  Consultar
                                </a>
                            )}
                          </div>
                      )}

                      {loadingFiles && (
                          <p className={styles.helpText}>
                            A preparar os ficheiros...
                          </p>
                      )}

                      <input
                          id="cv_file"
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleCVChange}
                          className={styles.fileInput}
                      />

                      <p className={styles.helpText}>
                        Documento PDF. Máximo 10 MB.
                      </p>

                      {selectedCV && (
                          <p className={styles.uploadName}>
                            Novo CV selecionado: {selectedCV.name}
                          </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* MENSAGENS */}
                {errorMessage && (
                    <p
                        className={`${styles.message} ${styles.errorMessage}`}
                        role="alert"
                    >
                      {errorMessage}
                    </p>
                )}

                {successMessage && (
                    <p
                        className={`${styles.message} ${styles.successMessage}`}
                        role="status"
                    >
                      {successMessage}
                    </p>
                )}

                {/* AÇÕES */}
                <div className={styles.formActions}>
                  <button
                      type="submit"
                      disabled={saving || !firebaseUid}
                      className={styles.primaryButton}
                  >
                    {saving ? "A guardar..." : "Guardar alterações"}
                  </button>
                </div>
              </form>

              {/* PUBLICAÇÃO */}
              <section className={`${styles.editorSection} mt-8`}>
                <div className={styles.editorSectionHeader}>
                  <div>
                    <p className={styles.eyebrow}>04 — Visibilidade</p>
                    <h2 className={styles.editorSectionTitle}>
                      Publicação do perfil
                    </h2>
                    <p className={styles.editorSectionDescription}>
                      Controla se a página Sobre Mim está visível no teu portefólio.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {published
                          ? "O teu perfil está publicado."
                          : "O teu perfil ainda não está publicado."}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      {published
                          ? "Os visitantes podem consultar a tua informação profissional."
                          : "A informação guardada não está visível publicamente."}
                    </p>
                  </div>

                  <button
                      type="button"
                      onClick={handleTogglePublication}
                      disabled={!canPublish || saving || !firebaseUid}
                      className={styles.primaryButton}
                  >
                    {saving
                        ? "A processar..."
                        : published
                            ? "Retirar de publicação"
                            : "Publicar perfil"}
                  </button>
                </div>

                {!profile?.id && (
                    <p className="text-xs text-gray-400 mt-4">
                      Guarda primeiro o perfil para poderes publicá-lo.
                    </p>
                )}
              </section>
            </>
        )}
      </section>
  );
}

export default SobreCMS;
