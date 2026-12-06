
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../../firebase/Firebaseconfig";

import {
    getCMSExperiences,
    getCMSExperienceSections,
    saveExperience,
    updateExperienceStatus,
    deleteExperience,
    saveExperienceSection,
    deleteExperienceSection,
} from "../services/experiencesService";

import {
    uploadFile,
    deleteFile,
    getPublicUrl,
    STORAGE_BUCKETS,
} from "../storageService";

// --------------------------------------------------
// CONFIGURAÇÃO
// --------------------------------------------------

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

const inputClass =
    "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-600 focus:ring-2 focus:ring-gray-200";

// --------------------------------------------------
// FUNÇÕES AUXILIARES
// --------------------------------------------------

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

// --------------------------------------------------
// HOOK
// --------------------------------------------------

export default function useExperiencesCMS() {
    const queryClient = useQueryClient();

    // ------------------------------------------------
    // AUTENTICAÇÃO
    // ------------------------------------------------

    const [firebaseUid, setFirebaseUid] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            if (!user) {
                setFirebaseUid(null);
                setAuthLoading(false);
                return;
            }

            setFirebaseUid(user.uid);
            setAuthLoading(false);
        });

        return unsubscribe;
    }, []);

    // ------------------------------------------------
    // ESTADO DO FORMULÁRIO
    // ------------------------------------------------

    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [activeStatus, setActiveStatus] = useState("PUBLICADO");

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [currentImagePath, setCurrentImagePath] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);

    const [pendingImageCleanup, setPendingImageCleanup] = useState([]);

    // ------------------------------------------------
    // ESTADO DAS SECÇÕES
    // ------------------------------------------------

    const [sections, setSections] = useState([]);
    const [loadingSections, setLoadingSections] = useState(false);
    const [savingSections, setSavingSections] = useState(false);

    // ------------------------------------------------
    // MENSAGENS E ESTADOS DE AÇÃO
    // ------------------------------------------------

    const [saving, setSaving] = useState(false);
    const [actionExperienceId, setActionExperienceId] = useState(null);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // ------------------------------------------------
    // TANSTACK QUERY - EXPERIÊNCIAS DO CMS
    // ------------------------------------------------

    const experiencesQuery = useQuery({
        queryKey: ["cms", "experiences", firebaseUid],
        queryFn: () => getCMSExperiences(firebaseUid),
        enabled: !!firebaseUid && !authLoading,
    });

    const experiences = useMemo(
        () => experiencesQuery.data ?? [],
        [experiencesQuery.data]
    );

    const loading =
        authLoading ||
        (!!firebaseUid && experiencesQuery.isLoading);

    // ------------------------------------------------
    // TRATAMENTO DE ERROS DA QUERY
    // ------------------------------------------------

    useEffect(() => {
        if (!authLoading && !firebaseUid) {
            setErrorMessage(
                "Inicia sessão para gerir as tuas experiências."
            );
            return;
        }

        if (experiencesQuery.isError) {
            console.error(
                "Erro ao carregar experiências:",
                experiencesQuery.error
            );

            setErrorMessage(
                "Não foi possível carregar as experiências."
            );
        }
    }, [
        authLoading,
        firebaseUid,
        experiencesQuery.isError,
        experiencesQuery.error,
    ]);

    // ------------------------------------------------
    // FILTROS DE EXPERIÊNCIAS
    // ------------------------------------------------

    const publishedExperiences = useMemo(
        () =>
            experiences.filter(
                (item) => item.status === "PUBLICADO"
            ),
        [experiences]
    );

    const draftExperiences = useMemo(
        () =>
            experiences.filter(
                (item) => item.status !== "PUBLICADO"
            ),
        [experiences]
    );

    const visibleExperiences =
        activeStatus === "PUBLICADO"
            ? publishedExperiences
            : draftExperiences;

    // ------------------------------------------------
    // INVALIDAÇÃO DA CACHE
    // ------------------------------------------------

    const invalidateExperienceQueries = useCallback(
        async (experienceId = null) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ["cms", "experiences"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["experiences"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["experience"],
                }),

                queryClient.invalidateQueries({
                    queryKey: ["projects"],
                }),
            ]);

            if (experienceId) {
                await queryClient.invalidateQueries({
                    queryKey: [
                        "cms",
                        "experience-sections",
                        firebaseUid,
                        experienceId,
                    ],
                });

                await queryClient.invalidateQueries({
                    queryKey: ["experience-sections", experienceId],
                });
            }
        },
        [queryClient, firebaseUid]
    );

    // ------------------------------------------------
    // MUTATION - GUARDAR EXPERIÊNCIA
    // ------------------------------------------------

    const saveExperienceMutation = useMutation({
        mutationFn: saveExperience,

        onSuccess: async (savedExperience) => {
            await invalidateExperienceQueries(savedExperience.id);
        },
    });

    // ------------------------------------------------
    // MUTATION - PUBLICAR EXPERIÊNCIA
    // ------------------------------------------------

    const updateStatusMutation = useMutation({
        mutationFn: updateExperienceStatus,

        onSuccess: async (_, variables) => {
            await invalidateExperienceQueries(variables.experienceId);
        },
    });

    // ------------------------------------------------
    // MUTATION - ELIMINAR EXPERIÊNCIA
    // ------------------------------------------------

    const deleteExperienceMutation = useMutation({
        mutationFn: deleteExperience,

        onSuccess: async (_, variables) => {
            await invalidateExperienceQueries(variables.experienceId);
        },
    });

    // ------------------------------------------------
    // MUTATION - GUARDAR SECÇÃO
    // ------------------------------------------------

    const saveSectionMutation = useMutation({
        mutationFn: saveExperienceSection,

        onSuccess: async (_, variables) => {
            await invalidateExperienceQueries(variables.experienceId);
        },
    });

    // ------------------------------------------------
    // MUTATION - ELIMINAR SECÇÃO
    // ------------------------------------------------

    const deleteSectionMutation = useMutation({
        mutationFn: deleteExperienceSection,

        onSuccess: async (_, variables) => {
            await invalidateExperienceQueries(variables.experienceId);
        },
    });

    // ------------------------------------------------
    // AUTENTICAÇÃO NAS OPERAÇÕES
    // ------------------------------------------------

    function getAuthenticatedUser() {
        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid) {
            throw new Error(
                "Inicia sessão para gerir as tuas experiências."
            );
        }

        return user;
    }

    // ------------------------------------------------
    // GESTÃO DE IMAGENS DO FORMULÁRIO
    // ------------------------------------------------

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

    // ------------------------------------------------
    // SECÇÕES - CARREGAMENTO COM CACHE
    // ------------------------------------------------

    async function loadExperienceSections(experienceId) {
        if (!experienceId || !firebaseUid) return;

        setLoadingSections(true);

        try {
            const data = await queryClient.fetchQuery({
                queryKey: [
                    "cms",
                    "experience-sections",
                    firebaseUid,
                    experienceId,
                ],
                queryFn: () =>
                    getCMSExperienceSections(
                        experienceId,
                        firebaseUid
                    ),
                staleTime: 0,
            });

            setSections(
                (data || [])
                    .map(normalizeSectionForEditor)
                    .sort(
                        (a, b) =>
                            (a.display_order ?? 0) -
                            (b.display_order ?? 0)
                    )
            );
        } catch (error) {
            console.error(
                "Erro ao carregar secções:",
                error
            );

            setErrorMessage(
                "Não foi possível carregar as secções."
            );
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

    // ------------------------------------------------
    // SECÇÕES - ADICIONAR
    // ------------------------------------------------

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

        setSections((previous) => [
            ...previous,
            newSection,
        ]);
    }

    // ------------------------------------------------
    // SECÇÕES - EDITAR
    // ------------------------------------------------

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

    // ------------------------------------------------
    // SECÇÕES - ELIMINAR
    // ------------------------------------------------

    async function handleDeleteSection(sectionId) {
        const section = sections.find(
            (item) => item.id === sectionId
        );

        if (!section) return;

        if (section.imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(section.imagePreview);
        }

        // Secção ainda não guardada na base de dados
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
            getAuthenticatedUser();

            await deleteSectionMutation.mutateAsync({
                sectionId,
                experienceId: editingId,
                firebaseUid,
            });

            await loadExperienceSections(editingId);

            setSuccessMessage(
                "Secção eliminada com sucesso."
            );
            setErrorMessage("");
        } catch (error) {
            console.error(
                "Erro ao eliminar secção:",
                error
            );

            setErrorMessage(
                error.message ||
                "Não foi possível eliminar a secção."
            );
        } finally {
            setSavingSections(false);
        }
    }

    // ------------------------------------------------
    // SECÇÕES - REORDENAR LOCALMENTE
    // ------------------------------------------------

    function handleMoveSection(sectionId, direction) {
        setSections((previous) => {
            const ordered = [...previous].sort(
                (a, b) =>
                    (a.display_order ?? 0) -
                    (b.display_order ?? 0)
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

            const [movedSection] = ordered.splice(
                currentIndex,
                1
            );

            ordered.splice(
                targetIndex,
                0,
                movedSection
            );

            return ordered.map((section, index) => ({
                ...section,
                display_order: index,
            }));
        });
    }

    // ------------------------------------------------
    // SECÇÕES - GUARDAR TODAS
    // ------------------------------------------------

    async function saveAllSections(experienceId) {
        if (!experienceId) return;

        setSavingSections(true);

        try {
            const orderedSections = [...sections].sort(
                (a, b) =>
                    (a.display_order ?? 0) -
                    (b.display_order ?? 0)
            );

            for (
                let index = 0;
                index < orderedSections.length;
                index += 1
            ) {
                const section = orderedSections[index];

                await saveSectionMutation.mutateAsync({
                    sectionId: section.isNew
                        ? null
                        : section.id,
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

    // ------------------------------------------------
    // FORMULÁRIO - ALTERAR CAMPOS
    // ------------------------------------------------

    function handleChange(event) {
        const {
            name,
            value,
            type,
            checked,
        } = event.target;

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

    // ------------------------------------------------
    // FORMULÁRIO - NOVA EXPERIÊNCIA
    // ------------------------------------------------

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

    // ------------------------------------------------
    // FORMULÁRIO - EDITAR EXPERIÊNCIA
    // ------------------------------------------------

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

        setCurrentImagePath(
            experience.image_path || null
        );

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

    // ------------------------------------------------
    // FORMULÁRIO - CANCELAR
    // ------------------------------------------------

    function handleCancel() {
        setShowForm(false);
        setEditingId(null);
        setFormData(emptyForm);

        resetImageForm();
        resetSections();

        setErrorMessage("");
        setSuccessMessage("");
    }

    // ------------------------------------------------
    // FORMULÁRIO - GUARDAR EXPERIÊNCIA
    // ------------------------------------------------

    async function handleSubmit(event) {
        event.preventDefault();

        // Evitar submissões repetidas
        if (saving) return;

        setErrorMessage("");
        setSuccessMessage("");

        let user;

        try {
            user = getAuthenticatedUser();
        } catch (error) {
            setErrorMessage(error.message);
            return;
        }

        // Validar campos obrigatórios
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

        // Validar datas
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

            // 1. Carregar nova imagem, se existir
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

            // 2. Preparar dados da experiência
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
                display_order:
                    Number(formData.display_order) || 0,
                image_path: imagePath,
            };

            // 3. Guardar na base de dados através do service
            const savedExperience =
                await saveExperienceMutation.mutateAsync({
                    experienceId: editingId,
                    firebaseUid: user.uid,
                    experienceData,
                });

            imageSavedToDatabase = true;

            // 4. Preparar imagens antigas para limpeza
            let cleanupCandidates = [
                ...pendingImageCleanup,
            ];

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

            // 5. Atualizar estado local da imagem
            setEditingId(savedExperience.id);
            setCurrentImagePath(imagePath || null);
            setImageFile(null);
            setRemoveImage(false);

            if (imagePreview?.startsWith("blob:")) {
                URL.revokeObjectURL(imagePreview);
            }

            setImagePreview(
                imagePath
                    ? getPublicUrl(
                        STORAGE_BUCKETS.EXPERIENCES,
                        imagePath
                    )
                    : null
            );

            // 6. Guardar secções
            if (sections.length > 0) {
                await saveAllSections(savedExperience.id);
            }

            // 7. Eliminar imagens antigas apenas depois
            // de todas as operações de gravação terem sucesso
            const cleanupItems = cleanupCandidates.filter(
                (item) =>
                    item.experienceId === savedExperience.id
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
                        (item) =>
                            item.experienceId !== savedExperience.id
                    ),
                    ...failedCleanupItems,
                ]);
            }

            // 8. Atualizar cache das experiências
            await invalidateExperienceQueries(
                savedExperience.id
            );

            setSuccessMessage(
                editingId
                    ? "Experiência e conteúdo atualizados com sucesso."
                    : "Experiência criada com sucesso. Já podes gerir as suas secções."
            );

            setFormData({ ...formData });
            setShowForm(true);
        } catch (error) {
            console.error(
                "Erro ao guardar experiência:",
                error
            );

            // Limpar imagem nova apenas se ainda não estiver
            // referenciada na base de dados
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

    // ------------------------------------------------
    // PUBLICAR / RETIRAR PUBLICAÇÃO
    // ------------------------------------------------

    async function handleTogglePublication(experience) {
        try {
            getAuthenticatedUser();
        } catch (error) {
            setErrorMessage(error.message);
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
            await updateStatusMutation.mutateAsync({
                experienceId: experience.id,
                firebaseUid,
                status: newStatus,
            });

            setSuccessMessage(
                newStatus === "PUBLICADO"
                    ? "Experiência publicada com sucesso."
                    : "Publicação retirada com sucesso."
            );

            await invalidateExperienceQueries(
                experience.id
            );
        } catch (error) {
            console.error(
                "Erro ao alterar publicação:",
                error
            );

            setErrorMessage(
                error.message ||
                "Não foi possível alterar o estado da experiência."
            );
        } finally {
            setActionExperienceId(null);
        }
    }

    // ------------------------------------------------
    // ELIMINAR EXPERIÊNCIA
    // ------------------------------------------------

    async function handleDeleteExperience(experience) {
        try {
            getAuthenticatedUser();
        } catch (error) {
            setErrorMessage(error.message);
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
            const deletedExperience =
                await deleteExperienceMutation.mutateAsync({
                    experienceId: experience.id,
                    firebaseUid,
                });

            // Eliminar imagem associada depois de eliminar
            // com sucesso o registo da experiência
            let imageCleanupFailed = false;

            if (deletedExperience.image_path) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.EXPERIENCES,
                        deletedExperience.image_path
                    );
                } catch (deleteError) {
                    console.error(
                        "Erro ao eliminar imagem:",
                        deleteError
                    );

                    imageCleanupFailed = true;
                }
            }

            setSuccessMessage(
                imageCleanupFailed
                    ? "Experiência eliminada, mas não foi possível remover a imagem associada."
                    : "Experiência eliminada com sucesso."
            );

            await invalidateExperienceQueries(
                experience.id
            );
        } catch (error) {
            console.error(
                "Erro ao eliminar experiência:",
                error
            );

            setErrorMessage(
                error.message ||
                "Não foi possível eliminar a experiência."
            );
        } finally {
            setActionExperienceId(null);
        }
    }

    // ------------------------------------------------
    // VALORES DEVOLVIDOS AO COMPONENTE
    // ------------------------------------------------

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
