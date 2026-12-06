
import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/Firebaseconfig";
import { supabase } from "../../supabase/supabaseService";

import {
    uploadFile,
    deleteFile,
    getPublicUrl,
    STORAGE_BUCKETS,
} from "../../supabase/storageService";

import {
    getCMSExperienceSections,
    saveExperienceSection,
    deleteExperienceSection,
} from "../../supabase/services/experiencesService";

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

const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];

function createSectionId() {
    return `new-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeSectionForEditor(section) {
    const content = section.content || {};

    return {
        ...section,
        isNew: false,
        title: section.title || "",
        section_type: section.section_type || "text",
        content: {
            ...content,
            text: content.text || "",
            alt: content.alt || content.image_alt || "",
            image_alt: content.image_alt || content.alt || "",
            caption: content.caption || "",
        },
        image_url: content.image_url || "",
        imageFile: null,
        imagePreview: content.image_url || "",
    };
}

export default function useExperiencesCMS() {
    const [experiences, setExperiences] = useState([]);
    const [formData, setFormData] = useState(emptyForm);

    const [firebaseUid, setFirebaseUid] = useState(null);
    const [editingId, setEditingId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savingSections, setSavingSections] = useState(false);
    const [loadingSections, setLoadingSections] = useState(false);
    const [actionExperienceId, setActionExperienceId] = useState(null);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [activeStatus, setActiveStatus] = useState("PUBLICADO");

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [currentImagePath, setCurrentImagePath] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [pendingImageCleanup, setPendingImageCleanup] = useState([]);

    const [sections, setSections] = useState([]);

    const inputClass =
        "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-600 focus:ring-2 focus:ring-gray-200";

    const publishedExperiences = useMemo(
        () => experiences.filter((item) => item.status === "PUBLICADO"),
        [experiences]
    );

    const draftExperiences = useMemo(
        () => experiences.filter((item) => item.status !== "PUBLICADO"),
        [experiences]
    );

    const visibleExperiences =
        activeStatus === "PUBLICADO"
            ? publishedExperiences
            : draftExperiences;

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            setErrorMessage("");

            if (!user) {
                setFirebaseUid(null);
                setExperiences([]);
                setErrorMessage("Inicia sessão para gerir as tuas experiências.");
                setLoading(false);
                return;
            }

            setFirebaseUid(user.uid);
            await loadExperiences(user.uid);
        });

        return unsubscribe;
    }, []);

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
            setErrorMessage("Não foi possível carregar as experiências.");
        } finally {
            setLoading(false);
        }
    }

    function resetImageForm() {
        if (imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(null);
        setImagePreview(null);
        setCurrentImagePath(null);
        setRemoveImage(false);
    }

    function handleImageChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!allowedImageTypes.includes(file.type)) {
            setErrorMessage("Formato não permitido. Utiliza JPG, PNG ou WEBP.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrorMessage("A imagem não pode exceder 5 MB.");
            event.target.value = "";
            return;
        }

        if (imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setRemoveImage(false);
        setErrorMessage("");
        setSuccessMessage("");
        event.target.value = "";
    }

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


    async function loadExperienceSections(experienceId) {
        if (!experienceId || !firebaseUid) return;

        setLoadingSections(true);

        try {
            const data = await getCMSExperienceSections(
                experienceId,
                firebaseUid
            );

            setSections(
                (data || [])
                    .map(normalizeSectionForEditor)
                    .sort(
                        (a, b) =>
                            (a.display_order ?? 0) - (b.display_order ?? 0)
                    )
            );
        } catch (error) {
            console.error("Erro ao carregar secções:", error);
            setErrorMessage("Não foi possível carregar as secções.");
        } finally {
            setLoadingSections(false);
        }
    }

    function resetSections() {
        sections.forEach((section) => {
            if (section.imagePreview?.startsWith("blob:")) {
                URL.revokeObjectURL(section.imagePreview);
            }
        });

        setSections([]);
    }

    function handleAddSection(type) {
        const newSection = {
            id: createSectionId(),
            isNew: true,
            title: "",
            section_type: type,
            content: {
                text: "",
                alt: "",
                image_alt: "",
                caption: "",
            },
            display_order: sections.length,
            image_url: "",
            imageFile: null,
            imagePreview: "",
        };

        setSections((previous) => [...previous, newSection]);
    }

    function handleChangeSection(sectionId, changes) {
        setSections((previous) =>
            previous.map((section) => {
                if (section.id !== sectionId) return section;

                return {
                    ...section,
                    ...changes,
                    content: changes.content
                        ? {
                            ...section.content,
                            ...changes.content,
                        }
                        : section.content,
                };
            })
        );
    }

    async function handleDeleteSection(sectionId) {
        const section = sections.find((item) => item.id === sectionId);

        if (!section) return;

        if (section.imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(section.imagePreview);
        }

        if (section.isNew) {
            setSections((previous) =>
                previous
                    .filter((item) => item.id !== sectionId)
                    .map((item, index) => ({
                        ...item,
                        display_order: index,
                    }))
            );

            return;
        }

        if (!editingId) return;

        setSavingSections(true);

        try {
            await deleteExperienceSection({
                sectionId,
                experienceId: editingId,
                firebaseUid,
            });

            await loadExperienceSections(editingId);
            setSuccessMessage("Secção eliminada com sucesso.");
        } catch (error) {
            console.error("Erro ao eliminar secção:", error);
            setErrorMessage("Não foi possível eliminar a secção.");
        } finally {
            setSavingSections(false);
        }
    }

    function handleMoveSection(sectionId, direction) {
        setSections((previous) => {
            const ordered = [...previous].sort(
                (a, b) =>
                    (a.display_order ?? 0) - (b.display_order ?? 0)
            );

            const currentIndex = ordered.findIndex(
                (section) => section.id === sectionId
            );

            const targetIndex =
                direction === "up"
                    ? currentIndex - 1
                    : currentIndex + 1;

            if (
                currentIndex === -1 ||
                targetIndex < 0 ||
                targetIndex >= ordered.length
            ) {
                return previous;
            }

            const [movedSection] = ordered.splice(currentIndex, 1);
            ordered.splice(targetIndex, 0, movedSection);

            return ordered.map((section, index) => ({
                ...section,
                display_order: index,
            }));
        });
    }

    async function saveAllSections(experienceId) {
        if (!experienceId) return;

        setSavingSections(true);

        try {
            const orderedSections = [...sections].sort(
                (a, b) =>
                    (a.display_order ?? 0) - (b.display_order ?? 0)
            );

            for (let index = 0; index < orderedSections.length; index += 1) {
                const section = orderedSections[index];

                await saveExperienceSection({
                    sectionId: section.isNew ? null : section.id,
                    experienceId,
                    firebaseUid,
                    sectionData: {
                        title: section.title || "",
                        section_type: section.section_type,
                        content: section.content || {},
                        display_order: index,
                    },
                    sectionImageFile: section.imageFile || null,
                });
            }

            await loadExperienceSections(experienceId);
        } finally {
            setSavingSections(false);
        }
    }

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

    function handleNewExperience() {
        setEditingId(null);
        setFormData({
            ...emptyForm,
            display_order: experiences.length,
        });

        resetImageForm();
        resetSections();

        setShowForm(true);
        setErrorMessage("");
        setSuccessMessage("");
    }

    async function handleEditExperience(experience) {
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
        resetSections();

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

        await loadExperienceSections(experience.id);
    }

    function handleCancel() {
        setShowForm(false);
        setEditingId(null);
        setFormData(emptyForm);
        resetImageForm();
        resetSections();
        setErrorMessage("");
        setSuccessMessage("");
    }

    async function handleSubmit(event) {
        event.preventDefault();

        // Evita submissões repetidas enquanto o formulário está a guardar.
        if (saving) return;

        setErrorMessage("");
        setSuccessMessage("");

        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid) {
            setErrorMessage("Inicia sessão para guardar as alterações.");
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
        let imageSavedToDatabase = false;

        try {
            const previousImagePath = currentImagePath;
            let imagePath = currentImagePath;

            // 1. Carregar a nova imagem, se existir.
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
                    : formData.end_date || null,
                is_current: formData.is_current,
                display_order: Number(formData.display_order) || 0,
                firebase_uid: user.uid,
                image_path: imagePath,
                updated_at: new Date().toISOString(),
            };

            // 2. Guardar os dados principais da experiência.
            let result;

            if (editingId) {
                result = await supabase
                    .from("experiences")
                    .update(experienceData)
                    .eq("id", editingId)
                    .eq("firebase_uid", user.uid)
                    .select()
                    .single();
            } else {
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

            const savedExperience = result.data;

            // A partir daqui, a imagem nova (se existir) já está referenciada
            // na base de dados. Não a eliminar se uma etapa posterior falhar.
            imageSavedToDatabase = true;

            // Preparar a lista de imagens antigas para eliminação apenas
            // depois de todas as secções terem sido guardadas com sucesso.
            let cleanupCandidates = [...pendingImageCleanup];

            if (
                previousImagePath &&
                (imageFile || removeImage) &&
                previousImagePath !== imagePath
            ) {
                const alreadyPending = cleanupCandidates.some(
                    (item) =>
                        item.experienceId === savedExperience.id &&
                        item.path === previousImagePath
                );

                if (!alreadyPending) {
                    cleanupCandidates.push({
                        experienceId: savedExperience.id,
                        path: previousImagePath,
                    });
                }

                setPendingImageCleanup(cleanupCandidates);
            }

            // Atualizar o estado local da imagem logo após a gravação principal.
            // Assim, uma nova tentativa não volta a carregar a mesma imagem.
            setEditingId(savedExperience.id);
            setCurrentImagePath(imagePath || null);
            setImageFile(null);
            setRemoveImage(false);

            if (imagePreview?.startsWith("blob:")) {
                URL.revokeObjectURL(imagePreview);
            }

            setImagePreview(
                imagePath
                    ? getPublicUrl(STORAGE_BUCKETS.EXPERIENCES, imagePath)
                    : null
            );

            // 3. Guardar as secções. Se alguma falhar, as imagens antigas
            // continuam no Storage e a imagem atual continua válida.
            if (sections.length > 0) {
                await saveAllSections(savedExperience.id);
            }

            // 4. Só após o sucesso das secções, eliminar imagens antigas
            // pendentes desta experiência.
            const cleanupItems = cleanupCandidates.filter(
                (item) => item.experienceId === savedExperience.id
            );

            const failedCleanupItems = [];

            for (const item of cleanupItems) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.EXPERIENCES,
                        item.path
                    );
                } catch (deleteError) {
                    console.error(
                        "Não foi possível eliminar uma imagem anterior:",
                        deleteError
                    );
                    failedCleanupItems.push(item);
                }
            }

            if (cleanupItems.length > 0) {
                setPendingImageCleanup((previous) => [
                    ...previous.filter(
                        (item) => item.experienceId !== savedExperience.id
                    ),
                    ...failedCleanupItems,
                ]);
            }

            await loadExperiences(user.uid);

            setSuccessMessage(
                editingId
                    ? "Experiência e conteúdo atualizados com sucesso."
                    : "Experiência criada com sucesso. Já podes gerir as suas secções."
            );

            setFormData({ ...formData });
            setShowForm(true);

        } catch (error) {
            console.error("Erro ao guardar experiência:", error);

            // Só limpar a nova imagem se a gravação principal não chegou
            // a referenciá-la na base de dados.
            if (uploadedImagePath && !imageSavedToDatabase) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.EXPERIENCES,
                        uploadedImagePath
                    );
                } catch (deleteError) {
                    console.error(
                        "Não foi possível limpar a nova imagem enviada:",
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


    async function handleTogglePublication(experience) {
        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid) {
            setErrorMessage("Inicia sessão para gerir as experiências.");
            return;
        }

        const newStatus =
            experience.status === "PUBLICADO"
                ? "RASCUNHO"
                : "PUBLICADO";

        setActionExperienceId(experience.id);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const { data, error } = await supabase
                .from("experiences")
                .update({
                    status: newStatus,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", experience.id)
                .eq("firebase_uid", user.uid)
                .select("id")
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                throw new Error("Não foi possível encontrar a experiência.");
            }

            setSuccessMessage(
                newStatus === "PUBLICADO"
                    ? "Experiência publicada com sucesso."
                    : "Publicação retirada com sucesso."
            );

            await loadExperiences(user.uid);
        } catch (error) {
            console.error("Erro ao alterar publicação:", error);
            setErrorMessage(
                error.message ||
                "Não foi possível alterar o estado da experiência."
            );
        } finally {
            setActionExperienceId(null);
        }
    }

    async function handleDeleteExperience(experience) {
        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid) {
            setErrorMessage("Inicia sessão para gerir as experiências.");
            return;
        }

        const confirmed = window.confirm(
            `Tens a certeza de que pretendes eliminar "${experience.title}"? Esta ação não pode ser desfeita.`
        );

        if (!confirmed) return;

        setActionExperienceId(experience.id);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const { data, error } = await supabase
                .from("experiences")
                .delete()
                .eq("id", experience.id)
                .eq("firebase_uid", user.uid)
                .select("id")
                .maybeSingle();

            if (error) throw error;

            if (!data) {
                throw new Error(
                    "A experiência não foi encontrada ou não pode ser eliminada."
                );
            }

            let imageCleanupFailed = false;

            if (experience.image_path) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.EXPERIENCES,
                        experience.image_path
                    );
                } catch (deleteError) {
                    console.error("Erro ao eliminar imagem:", deleteError);
                    imageCleanupFailed = true;
                }
            }

            setSuccessMessage(
                imageCleanupFailed
                    ? "Experiência eliminada, mas não foi possível remover a imagem associada."
                    : "Experiência eliminada com sucesso."
            );

            await loadExperiences(user.uid);
        } catch (error) {
            console.error("Erro ao eliminar experiência:", error);
            setErrorMessage(
                error.message || "Não foi possível eliminar a experiência."
            );
        } finally {
            setActionExperienceId(null);
        }
    }

    return {
        experiences,
        formData,
        firebaseUid,
        editingId,
        loading,
        saving,
        savingSections,
        loadingSections,
        actionExperienceId,
        errorMessage,
        successMessage,
        showForm,
        activeStatus,
        imagePreview,
        sections,
        inputClass,
        publishedExperiences,
        draftExperiences,
        visibleExperiences,
        setActiveStatus,
        handleNewExperience,
        handleEditExperience,
        handleCancel,
        handleSubmit,
        handleChange,
        handleImageChange,
        handleRemoveImage,
        handleAddSection,
        handleChangeSection,
        handleDeleteSection,
        handleMoveSection,
        handleTogglePublication,
        handleDeleteExperience,
    };
}




