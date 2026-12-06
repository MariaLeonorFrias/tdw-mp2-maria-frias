
const sectionTypes = [
    { value: "text", label: "Texto" },
    { value: "image", label: "Imagem" },
    { value: "text_image", label: "Texto + imagem" },
];

function SectionForm({
                         styles,
                         sectionTitle,
                         sectionType,
                         sectionContent,
                         sectionOrder,
                         selectedSectionImage,
                         sectionImagePreviewUrl,
                         onTitleChange,
                         onTypeChange,
                         onTextChange,
                         onAltChange,
                         onCaptionChange,
                         onImageChange,
                         onOrderChange,
                         onSubmit,
                         onCancel,
                         saving,
                         isEditing,
                     }) {
    const inputClass = styles.input;

    const needsImage =
        sectionType === "image" || sectionType === "text_image";

    const hasImage =
        Boolean(selectedSectionImage) ||
        Boolean(sectionImagePreviewUrl);

    const imageAlt =
        sectionContent.alt ||
        sectionContent.image_alt ||
        "";

    function handleSubmit(event) {
        event.preventDefault();

        if (saving) return;

        onSubmit(event);
    }

    return (
        <div className={styles.sectionForm}>
            <h3 className={styles.sectionFormTitle}>
                {isEditing ? "Editar secção" : "Nova secção"}
            </h3>

            <div className={styles.field}>
                <label htmlFor="section-title">
                    Título da secção
                </label>

                <input
                    id="section-title"
                    value={sectionTitle}
                    onChange={(event) =>
                        onTitleChange(event.target.value)
                    }
                    className={inputClass}
                    placeholder="Ex.: Enquadramento"
                    required
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="section-type">
                    Tipo de secção
                </label>

                <select
                    id="section-type"
                    value={sectionType}
                    onChange={(event) =>
                        onTypeChange(event.target.value)
                    }
                    className={inputClass}
                    disabled={saving}
                >
                    {sectionTypes.map((type) => (
                        <option
                            key={type.value}
                            value={type.value}
                        >
                            {type.label}
                        </option>
                    ))}
                </select>
            </div>

            {(sectionType === "text" ||
                sectionType === "text_image") && (
                <div className={styles.field}>
                    <label htmlFor="section-text">
                        Texto
                    </label>

                    <textarea
                        id="section-text"
                        rows={7}
                        value={sectionContent.text || ""}
                        onChange={(event) =>
                            onTextChange(event.target.value)
                        }
                        className={inputClass}
                        placeholder="Escreve o conteúdo desta secção..."
                        required
                    />
                </div>
            )}

            {needsImage && (
                <>
                    <div className={styles.field}>
                        <label htmlFor="section-image">
                            Imagem
                        </label>

                        <input
                            id="section-image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={onImageChange}
                            className={inputClass}
                            disabled={saving}
                        />

                        <p className={styles.helpText}>
                            Formatos aceites: JPG, PNG e WEBP.
                            Máximo: 8 MB.
                            {isEditing &&
                                " Podes manter a imagem atual ou selecionar outra."}
                        </p>
                    </div>

                    {sectionImagePreviewUrl && (
                        <div className={styles.field}>
                            <label>
                                Pré-visualização
                            </label>

                            <img
                                src={sectionImagePreviewUrl}
                                alt={
                                    imageAlt ||
                                    "Pré-visualização da imagem da secção"
                                }
                                style={{
                                    width: "100%",
                                    maxWidth: "420px",
                                    maxHeight: "260px",
                                    objectFit: "cover",
                                    borderRadius: "8px",
                                    display: "block",
                                }}
                            />
                        </div>
                    )}

                    <div className={styles.field}>
                        <label htmlFor="section-image-alt">
                            Texto alternativo
                        </label>

                        <input
                            id="section-image-alt"
                            value={imageAlt}
                            onChange={(event) =>
                                onAltChange(event.target.value)
                            }
                            className={inputClass}
                            placeholder="Descreve brevemente a imagem"
                        />

                        <p className={styles.helpText}>
                            Ajuda a descrever a imagem a pessoas que
                            utilizam leitores de ecrã.
                        </p>
                    </div>

                    {sectionType === "image" && (
                        <div className={styles.field}>
                            <label htmlFor="section-image-caption">
                                Legenda (opcional)
                            </label>

                            <input
                                id="section-image-caption"
                                value={sectionContent.caption || ""}
                                onChange={(event) =>
                                    onCaptionChange(event.target.value)
                                }
                                className={inputClass}
                                placeholder="Legenda da imagem"
                            />
                        </div>
                    )}
                </>
            )}

            <div className={styles.field}>
                <label htmlFor="section-order">
                    Ordem de apresentação
                </label>

                <input
                    id="section-order"
                    type="number"
                    min="0"
                    value={sectionOrder}
                    onChange={(event) =>
                        onOrderChange(event.target.value)
                    }
                    className={inputClass}
                    disabled={saving}
                />

                <p className={styles.helpText}>
                    Define a posição desta secção no projeto.
                </p>
            </div>

            <div className={styles.formActions}>
                <button
                    type="button"
                    onClick={onCancel}
                    className={styles.secondaryButton}
                    disabled={saving}
                >
                    Cancelar
                </button>

                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={saving || (needsImage && !hasImage)}
                    className={styles.primaryButton}
                >
                    {isEditing ? "Atualizar secção" : "Adicionar secção"}
                </button>
            </div>
        </div>
    );
}

export default SectionForm;
