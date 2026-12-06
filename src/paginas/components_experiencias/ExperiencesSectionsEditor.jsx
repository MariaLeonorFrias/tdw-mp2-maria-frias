
import { useState } from "react";

const sectionTypes = [
    {
        value: "text",
        label: "Texto",
        description: "Um bloco de conteúdo textual.",
    },
    {
        value: "image",
        label: "Imagem",
        description: "Uma imagem com texto alternativo e legenda.",
    },
    {
        value: "text_image",
        label: "Texto + Imagem",
        description: "Um bloco com texto e imagem.",
    },
];

export default function ExperienceSectionsEditor({
                                                     styles,
                                                     sections = [],
                                                     loadingSections,
                                                     saving,
                                                     onAddSection,
                                                     onChangeSection,
                                                     onDeleteSection,
                                                     onMoveSection,
                                                 }) {
    const [showTypePicker, setShowTypePicker] = useState(false);

    const orderedSections = [...sections].sort(
        (a, b) => (a.display_order ?? 0) - (b.display_order ?? 0)
    );

    function handleAdd(type) {
        onAddSection(type);
        setShowTypePicker(false);
    }

    function updateSection(section, changes) {
        onChangeSection(section.id, changes);
    }

    function updateContent(section, changes) {
        updateSection(section, {
            content: {
                ...(section.content || {}),
                ...changes,
            },
        });
    }

    function handleImageChange(section, event) {
        const file = event.target.files?.[0];

        if (!file) return;

        const acceptedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!acceptedTypes.includes(file.type)) {
            window.alert("Seleciona uma imagem JPG, PNG ou WEBP.");
            event.target.value = "";
            return;
        }

        if (file.size > 8 * 1024 * 1024) {
            window.alert("A imagem não pode ultrapassar 8 MB.");
            event.target.value = "";
            return;
        }

        const preview = URL.createObjectURL(file);

        updateSection(section, {
            imageFile: file,
            imagePreview: preview,
        });

        event.target.value = "";
    }

    function handleDelete(section) {
        const confirmed = window.confirm(
            `Queres eliminar a secção "${section.title || "Sem título"}"?`
        );

        if (confirmed) {
            onDeleteSection(section.id);
        }
    }

    function getImagePreview(section) {
        return (
            section.imagePreview ||
            section.image_url ||
            section.content?.image_url ||
            ""
        );
    }

    if (loadingSections) {
        return (
            <div className={styles.contentPanel}>
                <p className={styles.loading}>A carregar secções...</p>
            </div>
        );
    }

    return (
        <div className={styles.contentPanel}>
            <div className={styles.modularSections}>
                {orderedSections.map((section, index) => {
                    const needsImage =
                        section.section_type === "image" ||
                        section.section_type === "text_image";

                    const hasText =
                        section.section_type === "text" ||
                        section.section_type === "text_image";

                    const imagePreview = getImagePreview(section);

                    return (
                        <article
                            key={section.id}
                            className={styles.modularSection}
                        >
                            <div className={styles.modularSectionHeader}>
                                <div className={styles.modularSectionHeading}>
                  <span className={styles.eyebrow}>
                    SECÇÃO {String(index + 1).padStart(2, "0")}
                      {" · "}
                      {sectionTypes.find(
                          (item) => item.value === section.section_type
                      )?.label || "Conteúdo"}
                  </span>

                                    <strong>
                                        {section.title || "Nova secção"}
                                    </strong>
                                </div>

                                <div className={styles.modularSectionActions}>
                                    <button
                                        type="button"
                                        onClick={() => onMoveSection(section.id, "up")}
                                        disabled={saving || index === 0}
                                        className={styles.iconButton}
                                        aria-label="Mover secção para cima"
                                        title="Mover para cima"
                                    >
                                        ↑
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => onMoveSection(section.id, "down")}
                                        disabled={
                                            saving || index === orderedSections.length - 1
                                        }
                                        className={styles.iconButton}
                                        aria-label="Mover secção para baixo"
                                        title="Mover para baixo"
                                    >
                                        ↓
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(section)}
                                        disabled={saving}
                                        className={styles.textButton}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>

                            <div className={styles.modularSectionFields}>
                                <div className={styles.field}>
                                    <label htmlFor={`experience-section-title-${section.id}`}>
                                        Título da secção
                                    </label>

                                    <input
                                        id={`experience-section-title-${section.id}`}
                                        type="text"
                                        value={section.title || ""}
                                        onChange={(event) =>
                                            updateSection(section, {
                                                title: event.target.value,
                                            })
                                        }
                                        placeholder="Ex.: Enquadramento"
                                        className={styles.input}
                                        disabled={saving}
                                    />
                                </div>

                                {hasText && (
                                    <div className={styles.field}>
                                        <label htmlFor={`experience-section-text-${section.id}`}>
                                            Texto
                                        </label>

                                        <textarea
                                            id={`experience-section-text-${section.id}`}
                                            rows={6}
                                            value={section.content?.text || ""}
                                            onChange={(event) =>
                                                updateContent(section, {
                                                    text: event.target.value,
                                                })
                                            }
                                            placeholder="Escreve o conteúdo desta secção..."
                                            className={styles.input}
                                            disabled={saving}
                                        />
                                    </div>
                                )}

                                {needsImage && (
                                    <>
                                        <div className={styles.field}>
                                            <label htmlFor={`experience-section-image-${section.id}`}>
                                                Imagem
                                            </label>

                                            <input
                                                id={`experience-section-image-${section.id}`}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={(event) =>
                                                    handleImageChange(section, event)
                                                }
                                                className={styles.fileInput}
                                                disabled={saving}
                                            />

                                            <p className={styles.helpText}>
                                                JPG, PNG ou WEBP. Máximo de 8 MB.
                                                {section.imageFile
                                                    ? ` Ficheiro: ${section.imageFile.name}`
                                                    : " Podes manter a imagem atual ou selecionar outra."}
                                            </p>
                                        </div>

                                        {imagePreview && (
                                            <div className={styles.field}>
                                                <label>Pré-visualização</label>

                                                <img
                                                    src={imagePreview}
                                                    alt={
                                                        section.content?.alt ||
                                                        section.content?.image_alt ||
                                                        "Pré-visualização da imagem"
                                                    }
                                                    className={styles.sectionImagePreview}
                                                />
                                            </div>
                                        )}

                                        <div className={styles.field}>
                                            <label htmlFor={`experience-section-alt-${section.id}`}>
                                                Texto alternativo
                                            </label>

                                            <input
                                                id={`experience-section-alt-${section.id}`}
                                                type="text"
                                                value={
                                                    section.content?.alt ||
                                                    section.content?.image_alt ||
                                                    ""
                                                }
                                                onChange={(event) =>
                                                    updateContent(section, {
                                                        alt: event.target.value,
                                                        image_alt: event.target.value,
                                                    })
                                                }
                                                placeholder="Descreve brevemente a imagem"
                                                className={styles.input}
                                                disabled={saving}
                                            />
                                        </div>

                                        {section.section_type === "image" && (
                                            <div className={styles.field}>
                                                <label htmlFor={`experience-section-caption-${section.id}`}>
                                                    Legenda
                                                </label>

                                                <input
                                                    id={`experience-section-caption-${section.id}`}
                                                    type="text"
                                                    value={section.content?.caption || ""}
                                                    onChange={(event) =>
                                                        updateContent(section, {
                                                            caption: event.target.value,
                                                        })
                                                    }
                                                    placeholder="Legenda da imagem (opcional)"
                                                    className={styles.input}
                                                    disabled={saving}
                                                />
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </article>
                    );
                })}
            </div>

            <div className={styles.addSectionArea}>
                {showTypePicker && (
                    <div className={styles.sectionTypePicker}>
                        <div className={styles.sectionTypePickerHeader}>
                            <div>
                                <strong>Adicionar conteúdo</strong>
                                <p className={styles.helpText}>
                                    Escolhe o tipo de bloco que pretendes inserir.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowTypePicker(false)}
                                className={styles.textButton}
                                aria-label="Fechar opções"
                            >
                                ×
                            </button>
                        </div>

                        <div className={styles.sectionTypeOptions}>
                            {sectionTypes.map((type) => (
                                <button
                                    key={type.value}
                                    type="button"
                                    onClick={() => handleAdd(type.value)}
                                    className={styles.sectionTypeOption}
                                    disabled={saving}
                                >
                                    <strong>{type.label}</strong>
                                    <span>{type.description}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setShowTypePicker((current) => !current)}
                    className={styles.addSectionButton}
                    disabled={saving}
                    aria-expanded={showTypePicker}
                >
                    {showTypePicker ? "Fechar opções" : "+ Adicionar Secção"}
                </button>
            </div>
        </div>
    );
}
