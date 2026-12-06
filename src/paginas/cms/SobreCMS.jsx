
import useSobreCMS from "../../supabase/hooks/useSobreCMS";

function SobreCMS() {
  const {
    firebaseUid,
    profile,
    published,
    formData,
    handleChange,
    addInterest,
    updateInterest,
    removeInterest,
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

  const inputClass =
      "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-gray-500 focus:ring-2 focus:ring-gray-100";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  const sectionClass =
      "rounded-xl border border-gray-200 bg-white p-5 sm:p-7 space-y-6";

  const sectionTitleClass = "text-lg font-semibold text-gray-900";

  const sectionDescriptionClass = "text-sm text-gray-500 mt-1";

  return (
      <div className="mx-auto w-full max-w-5xl space-y-8 pb-12">

        {/* CABEÇALHO */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
              Gestão de conteúdo
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-gray-900">
              Sobre Mim
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Gere os conteúdos apresentados na tua página Sobre Mim.
            </p>
          </div>

          {!loading && firebaseUid && (
              <div className="flex flex-col items-start gap-2 sm:items-end">
            <span
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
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
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
              <p className="text-sm text-gray-500" role="status">
                A carregar os dados do perfil...
              </p>
            </div>
        ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-6">

                {/* 01 — APRESENTAÇÃO */}
                <section className={sectionClass}>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                      01 — Apresentação
                    </p>
                    <h2 className={sectionTitleClass}>
                      Apresentação profissional
                    </h2>
                    <p className={sectionDescriptionClass}>
                      Define a tua identidade e a informação introdutória do portefólio.
                    </p>
                  </div>

                  <div className="grid gap-5">
                    <div>
                      <label htmlFor="full_name" className={labelClass}>
                        Nome completo
                      </label>
                      <input
                          id="full_name"
                          name="full_name"
                          type="text"
                          autoComplete="name"
                          value={formData.full_name}
                          onChange={handleChange}
                          className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="professional_title" className={labelClass}>
                        Título profissional
                      </label>
                      <input
                          id="professional_title"
                          name="professional_title"
                          type="text"
                          value={formData.professional_title}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="Ex.: Designer de comunicação"
                      />
                    </div>

                    <div>
                      <label htmlFor="biography" className={labelClass}>
                        Biografia
                      </label>
                      <textarea
                          id="biography"
                          name="biography"
                          rows={6}
                          value={formData.biography}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="Escreve uma breve apresentação profissional."
                      />
                    </div>
                  </div>
                </section>

                {/* 02 — ABORDAGEM */}
                <section className={sectionClass}>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                      02 — Abordagem
                    </p>
                    <h2 className={sectionTitleClass}>
                      A minha abordagem
                    </h2>
                    <p className={sectionDescriptionClass}>
                      Edita o título e os parágrafos desta secção.
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label htmlFor="approach_title" className={labelClass}>
                        Título da secção
                      </label>
                      <input
                          id="approach_title"
                          name="approach_title"
                          type="text"
                          value={formData.approach_title}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="Ex.: A minha abordagem"
                      />
                    </div>

                    <div>
                      <label htmlFor="approach_paragraph_1" className={labelClass}>
                        Primeiro parágrafo
                      </label>
                      <textarea
                          id="approach_paragraph_1"
                          name="approach_paragraph_1"
                          rows={4}
                          value={formData.approach_paragraph_1}
                          onChange={handleChange}
                          className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="approach_paragraph_2" className={labelClass}>
                        Segundo parágrafo
                      </label>
                      <textarea
                          id="approach_paragraph_2"
                          name="approach_paragraph_2"
                          rows={4}
                          value={formData.approach_paragraph_2}
                          onChange={handleChange}
                          className={inputClass}
                      />
                    </div>
                  </div>
                </section>

                {/* 03 — ÁREAS DE INTERESSE */}
                <section className={sectionClass}>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                      03 — Áreas de interesse
                    </p>
                    <h2 className={sectionTitleClass}>
                      Interesses e competências
                    </h2>
                    <p className={sectionDescriptionClass}>
                      Gere as áreas que queres destacar na tua página.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="interests_title" className={labelClass}>
                      Título da secção
                    </label>
                    <input
                        id="interests_title"
                        name="interests_title"
                        type="text"
                        value={formData.interests_title}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Ex.: Áreas de interesse"
                    />
                  </div>

                  <div>
                    <label htmlFor="interests_description" className={labelClass}>
                      Descrição geral
                    </label>
                    <textarea
                        id="interests_description"
                        name="interests_description"
                        rows={3}
                        value={formData.interests_description}
                        onChange={handleChange}
                        className={inputClass}
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <h3 className="text-sm font-semibold text-gray-800">
                        Áreas adicionadas ({formData.interests?.length || 0})
                      </h3>

                      <button
                          type="button"
                          onClick={addInterest}
                          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        + Adicionar área
                      </button>
                    </div>

                    {formData.interests?.length > 0 ? (
                        formData.interests.map((interest, index) => (
                            <div
                                key={interest.id}
                                className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4"
                            >
                              <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Área {String(index + 1).padStart(2, "0")}
                        </span>

                                <button
                                    type="button"
                                    onClick={() => removeInterest(interest.id)}
                                    className="text-xs font-medium text-red-600 hover:text-red-800"
                                >
                                  Remover
                                </button>
                              </div>

                              <div>
                                <label
                                    htmlFor={`interest-title-${interest.id}`}
                                    className={labelClass}
                                >
                                  Título
                                </label>
                                <input
                                    id={`interest-title-${interest.id}`}
                                    type="text"
                                    value={interest.title}
                                    onChange={(event) =>
                                        updateInterest(
                                            interest.id,
                                            "title",
                                            event.target.value
                                        )
                                    }
                                    className={inputClass}
                                    placeholder="Ex.: UX/UI Design"
                                />
                              </div>

                              <div>
                                <label
                                    htmlFor={`interest-description-${interest.id}`}
                                    className={labelClass}
                                >
                                  Descrição
                                </label>
                                <textarea
                                    id={`interest-description-${interest.id}`}
                                    rows={3}
                                    value={interest.description}
                                    onChange={(event) =>
                                        updateInterest(
                                            interest.id,
                                            "description",
                                            event.target.value
                                        )
                                    }
                                    className={inputClass}
                                    placeholder="Descreve esta área de interesse."
                                />
                              </div>
                            </div>
                        ))
                    ) : (
                        <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                          Ainda não adicionaste nenhuma área de interesse.
                        </p>
                    )}
                  </div>
                </section>

                {/* 04 — PERSPETIVA */}
                <section className={sectionClass}>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                      04 — Perspetiva
                    </p>
                    <h2 className={sectionTitleClass}>
                      Citação em destaque
                    </h2>
                    <p className={sectionDescriptionClass}>
                      Gere a frase e a autoria apresentadas nesta secção.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="perspective_quote" className={labelClass}>
                      Citação
                    </label>
                    <textarea
                        id="perspective_quote"
                        name="perspective_quote"
                        rows={4}
                        value={formData.perspective_quote}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Escreve uma frase que represente a tua perspetiva."
                    />
                  </div>

                  <div>
                    <label htmlFor="perspective_author" className={labelClass}>
                      Autor
                    </label>
                    <input
                        id="perspective_author"
                        name="perspective_author"
                        type="text"
                        value={formData.perspective_author}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Ex.: O meu nome"
                    />
                  </div>
                </section>

                {/* 05 — CONTACTO */}
                <section className={sectionClass}>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                      05 — Contacto
                    </p>
                    <h2 className={sectionTitleClass}>
                      Informação de contacto
                    </h2>
                    <p className={sectionDescriptionClass}>
                      Define a mensagem e os dados de contacto apresentados publicamente.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="contact_title" className={labelClass}>
                      Título da secção
                    </label>
                    <input
                        id="contact_title"
                        name="contact_title"
                        type="text"
                        value={formData.contact_title}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Ex.: Vamos conversar?"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact_description" className={labelClass}>
                      Descrição
                    </label>
                    <textarea
                        id="contact_description"
                        name="contact_description"
                        rows={3}
                        value={formData.contact_description}
                        onChange={handleChange}
                        className={inputClass}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="location" className={labelClass}>
                        Localização
                      </label>
                      <input
                          id="location"
                          name="location"
                          type="text"
                          autoComplete="address-level2"
                          value={formData.location}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="Ex.: Aveiro, Portugal"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className={labelClass}>
                        Email de contacto
                      </label>
                      <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={formData.email}
                          onChange={handleChange}
                          className={inputClass}
                          placeholder="nome@exemplo.pt"
                      />
                    </div>
                  </div>
                </section>

                {/* 06 — FOTOGRAFIA E CV */}
                <section className={sectionClass}>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                      06 — Ficheiros
                    </p>
                    <h2 className={sectionTitleClass}>
                      Fotografia e currículo
                    </h2>
                    <p className={sectionDescriptionClass}>
                      Gere a fotografia de perfil e o currículo disponibilizado no portefólio.
                    </p>
                  </div>

                  <div className="grid gap-8 md:grid-cols-2">

                    {/* FOTOGRAFIA */}
                    <div className="space-y-4">
                      <label htmlFor="profile_image" className={labelClass}>
                        Fotografia de perfil
                      </label>

                      <div className="flex items-center gap-4">
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                          {displayedImage ? (
                              <img
                                  src={displayedImage}
                                  alt="Pré-visualização do perfil"
                                  className="h-full w-full object-cover"
                              />
                          ) : (
                              <span className="text-xs text-gray-400">
                          Sem imagem
                        </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <input
                              id="profile_image"
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={handleImageChange}
                              className="block w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                          />

                          <p className="mt-2 text-xs text-gray-400">
                            JPG, PNG ou WebP. Máximo 5 MB.
                          </p>

                          {selectedImage && (
                              <p className="mt-2 break-all text-xs text-gray-600">
                                Nova imagem: {selectedImage.name}
                              </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* CURRÍCULO */}
                    <div className="space-y-4">
                      <label htmlFor="cv_file" className={labelClass}>
                        Curriculum Vitae
                      </label>

                      {formData.cv_url && (
                          <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                      <span className="rounded-md bg-red-50 px-3 py-2 text-xs font-bold text-red-600">
                        PDF
                      </span>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-gray-800">
                                CV guardado
                              </p>
                              <p className="truncate text-xs text-gray-500">
                                {formData.cv_url.split("/").pop()}
                              </p>
                            </div>

                            {cvPreviewUrl && (
                                <a
                                    href={cvPreviewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm font-medium text-gray-700 underline"
                                >
                                  Consultar
                                </a>
                            )}
                          </div>
                      )}

                      {loadingFiles && (
                          <p className="text-xs text-gray-400">
                            A preparar os ficheiros...
                          </p>
                      )}

                      <input
                          id="cv_file"
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleCVChange}
                          className="block w-full text-sm text-gray-500 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                      />

                      <p className="text-xs text-gray-400">
                        Documento PDF. Máximo 10 MB.
                      </p>

                      {selectedCV && (
                          <p className="break-all text-xs text-gray-600">
                            Novo CV: {selectedCV.name}
                          </p>
                      )}
                    </div>
                  </div>
                </section>

                {/* MENSAGENS */}
                {errorMessage && (
                    <p
                        className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                        role="alert"
                    >
                      {errorMessage}
                    </p>
                )}

                {successMessage && (
                    <p
                        className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                        role="status"
                    >
                      {successMessage}
                    </p>
                )}

                {/* GUARDAR */}
                <div className="flex justify-end">
                  <button
                      type="submit"
                      disabled={saving || !firebaseUid}
                      className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "A guardar..." : "Guardar alterações"}
                  </button>
                </div>
              </form>

              {/* 07 — PUBLICAÇÃO */}
              <section className="rounded-xl border border-gray-200 bg-gray-50 p-5 sm:p-7">
                <div className="mb-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
                    07 — Visibilidade
                  </p>
                  <h2 className={sectionTitleClass}>
                    Publicação do perfil
                  </h2>
                  <p className={sectionDescriptionClass}>
                    Controla se a página Sobre Mim está visível no teu portefólio.
                  </p>
                </div>

                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {published
                          ? "O teu perfil está publicado."
                          : "O teu perfil ainda não está publicado."}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {published
                          ? "Os visitantes podem consultar a tua informação profissional."
                          : "A informação guardada não está visível publicamente."}
                    </p>
                  </div>

                  <button
                      type="button"
                      onClick={handleTogglePublication}
                      disabled={!canPublish || saving || !firebaseUid}
                      className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving
                        ? "A processar..."
                        : published
                            ? "Retirar de publicação"
                            : "Publicar perfil"}
                  </button>
                </div>

                {!profile?.id && (
                    <p className="mt-4 text-xs text-gray-400">
                      Guarda primeiro o perfil para poderes publicá-lo.
                    </p>
                )}
              </section>
            </>
        )}
      </div>
  );
}

export default SobreCMS;
