import React, { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/Firebaseconfig";
import { supabase } from "../../supabase/supabaseService";

import {
    uploadFile,
    deleteFile,
    getPublicUrl,
    STORAGE_BUCKETS,
} from "../../supabase/storageService";

const emptyForm = {
    title: "",
    organization: "",
    type: "ACADEMICA",
    description: "",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    display_order: 0,
};

const allowedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

function ExperienciasCMS() {
    const [experiences, setExperiences] = useState([]);
    const [formData, setFormData] = useState(emptyForm);

    const [firebaseUid, setFirebaseUid] = useState(null);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [showForm, setShowForm] = useState(false);

    // Gestão da imagem
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [currentImagePath, setCurrentImagePath] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);

    // Verificar autenticação e carregar experiências
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            setErrorMessage("");

            if (!user) {
                setFirebaseUid(null);
                setExperiences([]);
                setErrorMessage(
                    "Inicia sessão para gerir as tuas experiências."
                );
                setLoading(false);
                return;
            }

            setFirebaseUid(user.uid);
            await loadExperiences(user.uid);
        });

        return unsubscribe;
    }, []);

    // Consultar experiências do utilizador
    async function loadExperiences(uid) {
        try {
            const { data, error } = await supabase
                .from("experiences")
                .select("*")
                .eq("firebase_uid", uid)
                .order("display_order", { ascending: true })
                .order("start_date", { ascending: false });

            if (error) throw error;

            setExperiences(data || []);
        } catch (error) {
            console.error("Erro ao carregar experiências:", error);
            setErrorMessage(
                "Não foi possível carregar as experiências."
            );
        } finally {
            setLoading(false);
        }
    }

    // Atualizar campos do formulário
    function handleChange(event) {
        const { name, value, type, checked } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
            ...(name === "is_current" && checked
                ? { end_date: "" }
                : {}),
        }));

        setErrorMessage("");
        setSuccessMessage("");
    }
    // Selecionar imagem
    function handleImageChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!allowedImageTypes.includes(file.type)) {
            setErrorMessage(
                "Formato não permitido. Utiliza JPG, PNG ou WEBP."
            );
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrorMessage(
                "A imagem não pode exceder 5 MB."
            );
            event.target.value = "";
            return;
        }

        // Libertar URL temporário anterior
        if (imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setRemoveImage(false);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // Remover imagem selecionada ou existente
    function handleRemoveImage() {
        if (imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(null);
        setImagePreview(null);
        setRemoveImage(true);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // Limpar dados da imagem
    function resetImageForm() {
        if (imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(null);
        setImagePreview(null);
        setCurrentImagePath(null);
        setRemoveImage(false);
    }

    // Abrir formulário para criar uma experiência
    function handleNewExperience() {
        setEditingId(null);
        setFormData({
            ...emptyForm,
            display_order: experiences.length,
        });

        resetImageForm();

        setShowForm(true);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // Abrir formulário para editar uma experiência
    function handleEditExperience(experience) {
        setEditingId(experience.id);

        setFormData({
            title: experience.title || "",
            organization: experience.organization || "",
            type: experience.type || "ACADEMICA",
            description: experience.description || "",
            location: experience.location || "",
            start_date: experience.start_date || "",
            end_date: experience.end_date || "",
            is_current: experience.is_current || false,
            display_order: experience.display_order ?? 0,
        });

        resetImageForm();

        setCurrentImagePath(experience.image_path || null);

        setImagePreview(
            experience.image_path
                ? getPublicUrl(
                    STORAGE_BUCKETS.EXPERIENCES,
                    experience.image_path
                )
                : null
        );

        setShowForm(true);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // Fechar formulário
    function handleCancel() {
        setShowForm(false);
        setEditingId(null);
        setFormData(emptyForm);
        resetImageForm();
        setErrorMessage("");
        setSuccessMessage("");
    }

    // Guardar experiência
    async function handleSubmit(event) {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid) {
            setErrorMessage(
                "Inicia sessão para guardar as alterações."
            );
            return;
        }

        if (
            !formData.title.trim() ||
            !formData.organization.trim() ||
            !formData.start_date
        ) {
            setErrorMessage(
                "Preenche a designação, a organização e a data de início."
            );
            return;
        }

        if (
            !formData.is_current &&
            formData.end_date &&
            formData.end_date < formData.start_date
        ) {
            setErrorMessage(
                "A data de conclusão não pode ser anterior à data de início."
            );
            return;
        }

        setSaving(true);

        let uploadedImagePath = null;

        try {
            // Determinar o caminho da imagem a guardar
            let imagePath = currentImagePath;

            // Se foi selecionada uma nova imagem, fazer upload
            if (imageFile) {
                uploadedImagePath = await uploadFile({
                    bucket: STORAGE_BUCKETS.EXPERIENCES,
                    file: imageFile,
                    firebaseUid: user.uid,
                    folder: "experiences",
                    allowedTypes: allowedImageTypes,
                    maxSizeMB: 5,
                });

                imagePath = uploadedImagePath;
            }

            // Se foi pedida a remoção da imagem
            if (removeImage) {
                imagePath = null;
            }

            const experienceData = {
                title: formData.title.trim(),
                organization: formData.organization.trim(),
                type: formData.type,
                description: formData.description.trim(),
                location: formData.location.trim(),
                start_date: formData.start_date,
                end_date: formData.is_current
                    ? null
                    : (formData.end_date || null),
                is_current: formData.is_current,
                display_order: Number(formData.display_order) || 0,
                firebase_uid: user.uid,
                image_path: imagePath,
                updated_at: new Date().toISOString(),
            };

            let result;

            if (editingId) {
                // Atualizar experiência existente
                result = await supabase
                    .from("experiences")
                    .update(experienceData)
                    .eq("id", editingId)
                    .eq("firebase_uid", user.uid)
                    .select()
                    .single();
            } else {
                // Criar nova experiência
                result = await supabase
                    .from("experiences")
                    .insert({
                        ...experienceData,
                        status: "RASCUNHO",
                    })
                    .select()
                    .single();
            }

            if (result.error) throw result.error;

            // Eliminar imagem anterior após guardar com sucesso
            const imageWasChanged =
                currentImagePath &&
                (imageFile || removeImage);

            if (imageWasChanged) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.EXPERIENCES,
                        currentImagePath
                    );
                } catch (deleteError) {
                    console.error(
                        "Não foi possível eliminar a imagem anterior:",
                        deleteError
                    );
                }
            }

            setSuccessMessage(
                editingId
                    ? "Experiência atualizada com sucesso."
                    : "Experiência criada com sucesso."
            );

            await loadExperiences(user.uid);

            setShowForm(false);
            setEditingId(null);
            setFormData(emptyForm);
            resetImageForm();

        } catch (error) {
            console.error("Erro ao guardar experiência:", error);

            // Se o upload foi feito mas a gravação falhou,
            // eliminar o ficheiro que acabou de ser enviado
            if (uploadedImagePath) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.EXPERIENCES,
                        uploadedImagePath
                    );
                } catch (deleteError) {
                    console.error(
                        "Não foi possível limpar a imagem enviada:",
                        deleteError
                    );
                }
            }

            setErrorMessage(
                error.message ||
                "Não foi possível guardar a experiência. Verifica os dados e tenta novamente."
            );

        } finally {
            setSaving(false);
        }
    }

    const inputClass =
        "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-600 focus:ring-2 focus:ring-gray-200";

    return (
        <section className="mx-auto max-w-4xl">

            {/* Cabeçalho */}
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                        Gestão de experiências
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Gere o teu percurso académico e profissional.
                    </p>
                </div>

                {!showForm && (
                    <button
                        type="button"
                        onClick={handleNewExperience}
                        disabled={!firebaseUid}
                        className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
                    >
                        + Nova experiência
                    </button>
                )}
            </header>

            {/* Mensagens */}
            {errorMessage && (
                <p
                    className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700"
                    role="alert"
                >
                    {errorMessage}
                </p>
            )}

            {successMessage && (
                <p
                    className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700"
                    role="status"
                >
                    {successMessage}
                </p>
            )}

            {/* Carregamento */}
            {loading ? (
                <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">
                    A carregar experiências...
                </p>
            ) : showForm ? (                /* Formulário de criação e edição */
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Informação geral */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-5">
                            <h2 className="text-base font-semibold text-gray-900">
                                {editingId
                                    ? "Editar experiência"
                                    : "Nova experiência"}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Informação geral da experiência.
                            </p>
                        </div>

                        <div className="space-y-5">

                            <div>
                                <label
                                    htmlFor="type"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Tipo de experiência
                                </label>

                                <select
                                    id="type"
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className={inputClass}
                                >
                                    <option value="ACADEMICA">
                                        Académica
                                    </option>
                                    <option value="PROFISSIONAL">
                                        Profissional
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label
                                    htmlFor="title"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Designação / Cargo
                                </label>

                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Ex.: Mestrado em Comunicação e Tecnologias Web"
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="organization"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Instituição / Organização
                                </label>

                                <input
                                    id="organization"
                                    name="organization"
                                    type="text"
                                    value={formData.organization}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Ex.: Universidade de Aveiro"
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="description"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Descrição
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    rows={5}
                                    value={formData.description}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Descreve esta experiência..."
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="location"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Localização
                                </label>

                                <input
                                    id="location"
                                    name="location"
                                    type="text"
                                    value={formData.location}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Ex.: Aveiro, Portugal"
                                />
                            </div>

                        </div>
                    </section>

                    {/* Imagem da experiência */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-5">
                            <h2 className="text-base font-semibold text-gray-900">
                                Imagem
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Adiciona uma imagem ou logótipo associado
                                à experiência.
                            </p>
                        </div>

                        {imagePreview ? (
                            <div className="space-y-4">
                                <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                                    <img
                                        src={imagePreview}
                                        alt="Pré-visualização da experiência"
                                        className="h-48 w-full object-contain"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <label
                                        htmlFor="experience-image"
                                        className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                                    >
                                        Substituir imagem
                                    </label>

                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                                    >
                                        Remover imagem
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <label
                                htmlFor="experience-image"
                                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-gray-500 hover:bg-gray-100"
                            >
                                <span className="text-sm font-medium text-gray-700">
                                    Selecionar imagem
                                </span>

                                <span className="mt-2 text-xs text-gray-500">
                                    JPG, PNG ou WEBP · Máximo 5 MB
                                </span>
                            </label>
                        )}

                        <input
                            id="experience-image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="sr-only"
                        />

                        <p className="mt-3 text-xs text-gray-500">
                            A imagem é opcional. Podes adicioná-la ou
                            alterá-la sempre que editares a experiência.
                        </p>
                    </section>

                    {/* Datas */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900">
                            Duração
                        </h2>

                        <div className="mt-5 grid gap-5 sm:grid-cols-2">

                            <div>
                                <label
                                    htmlFor="start_date"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Data de início
                                </label>

                                <input
                                    id="start_date"
                                    name="start_date"
                                    type="date"
                                    value={formData.start_date}
                                    onChange={handleChange}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="end_date"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Data de conclusão
                                </label>

                                <input
                                    id="end_date"
                                    name="end_date"
                                    type="date"
                                    value={formData.end_date}
                                    onChange={handleChange}
                                    disabled={formData.is_current}
                                    min={formData.start_date || undefined}
                                    className={inputClass}
                                />
                            </div>

                        </div>

                        <label className="mt-5 flex items-center gap-3 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                name="is_current"
                                checked={formData.is_current}
                                onChange={handleChange}
                                className="h-4 w-4 rounded border-gray-300"
                            />

                            Esta experiência ainda está em curso
                        </label>
                    </section>

                    {/* Organização */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900">
                            Organização
                        </h2>

                        <div className="mt-5">
                            <label
                                htmlFor="display_order"
                                className="text-sm font-medium text-gray-700"
                            >
                                Ordem de apresentação
                            </label>

                            <input
                                id="display_order"
                                name="display_order"
                                type="number"
                                min="0"
                                value={formData.display_order}
                                onChange={handleChange}
                                className={inputClass}
                            />

                            <p className="mt-2 text-xs text-gray-500">
                                Números mais baixos aparecem primeiro.
                            </p>
                        </div>
                    </section>

                    {/* Ações */}
                    <div className="flex flex-wrap justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="rounded-md border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving
                                ? "A guardar..."
                                : "Guardar experiência"}
                        </button>
                    </div>

                </form>

            ) : (                /* Lista de experiências */
                <div className="space-y-4">

                    {experiences.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
                            <h2 className="text-base font-semibold text-gray-900">
                                Ainda não tens experiências
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                Adiciona a tua formação académica ou
                                percurso profissional.
                            </p>

                            <button
                                type="button"
                                onClick={handleNewExperience}
                                className="mt-5 rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700"
                            >
                                Adicionar primeira experiência
                            </button>
                        </div>
                    ) : (
                        experiences.map((experience) => (
                            <article
                                key={experience.id}
                                className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">

                                    <div className="min-w-0 flex-1">

                                        {experience.image_path && (
                                            <div className="mb-4 flex h-24 w-32 items-center justify-center overflow-hidden rounded-md border border-gray-200 bg-gray-50">
                                                <img
                                                    src={getPublicUrl(
                                                        STORAGE_BUCKETS.EXPERIENCES,
                                                        experience.image_path
                                                    )}
                                                    alt={`Imagem de ${experience.organization}`}
                                                    className="h-full w-full object-contain"
                                                />
                                            </div>
                                        )}

                                        <div className="mb-3 flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                                {experience.type === "ACADEMICA"
                                                    ? "Académica"
                                                    : "Profissional"}
                                            </span>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                    experience.status === "PUBLICADO"
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-yellow-50 text-yellow-700"
                                                }`}
                                            >
                                                {experience.status || "RASCUNHO"}
                                            </span>
                                        </div>

                                        <h2 className="text-lg font-semibold text-gray-900">
                                            {experience.title}
                                        </h2>

                                        <p className="mt-1 text-sm font-medium text-gray-700">
                                            {experience.organization}
                                        </p>

                                        <p className="mt-2 text-sm text-gray-500">
                                            {experience.start_date || "Data não definida"}
                                            {" — "}
                                            {experience.is_current
                                                ? "Atual"
                                                : experience.end_date || "Sem data de conclusão"}
                                        </p>

                                        {experience.location && (
                                            <p className="mt-1 text-sm text-gray-500">
                                                {experience.location}
                                            </p>
                                        )}

                                        {experience.description && (
                                            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-gray-600">
                                                {experience.description}
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleEditExperience(experience)}
                                        className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                                    >
                                        Editar
                                    </button>

                                </div>
                            </article>
                        ))
                    )}

                </div>
            )}

        </section>
    );
}

export default ExperienciasCMS;