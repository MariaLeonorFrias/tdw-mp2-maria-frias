
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../../firebase/Firebaseconfig";

import {
    getCMSProfile,
    getProfileFileUrls,
    saveProfile,
    updateProfileStatus,
} from "../services/profileService";

import {
    uploadFile,
    deleteFile,
    STORAGE_BUCKETS,
} from "../storageService";

const emptyForm = {
    full_name: "",
    professional_title: "",
    biography: "",
    location: "",
    email: "",
    profile_image: "",
    cv_url: "",
};

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 5;
const MAX_CV_SIZE = 10;

// --------------------------------------------------
// HOOK
// --------------------------------------------------

export default function useSobreCMS() {
    const queryClient = useQueryClient();

    // Autenticação
    const [firebaseUid, setFirebaseUid] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    // Formulário
    const [formData, setFormData] = useState(emptyForm);
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedCV, setSelectedCV] = useState(null);

    // Mensagens
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // --------------------------------------------------
    // AUTENTICAÇÃO FIREBASE
    // --------------------------------------------------

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setFirebaseUid(user?.uid || null);
            setAuthLoading(false);

            if (!user) {
                setFormData(emptyForm);
                setSelectedImage(null);
                setSelectedCV(null);
            }

            setErrorMessage("");
            setSuccessMessage("");
        });

        return unsubscribe;
    }, []);

    // --------------------------------------------------
    // CONSULTAR PERFIL
    // --------------------------------------------------

    const profileQuery = useQuery({
        queryKey: ["cms", "profile", firebaseUid],
        queryFn: () => getCMSProfile(firebaseUid),
        enabled: !!firebaseUid && !authLoading,
    });

    const profile = profileQuery.data ?? null;

    // --------------------------------------------------
    // SINCRONIZAR FORMULÁRIO
    // --------------------------------------------------

    useEffect(() => {
        if (!profile) {
            setFormData(emptyForm);
            setSelectedImage(null);
            setSelectedCV(null);
            return;
        }

        setFormData({
            full_name: profile.full_name || "",
            professional_title: profile.professional_title || "",
            biography: profile.biography || "",
            location: profile.location || "",
            email: profile.email || "",
            profile_image: profile.profile_image || "",
            cv_url: profile.cv_url || "",
        });

        setSelectedImage(null);
        setSelectedCV(null);
    }, [profile]);

    // --------------------------------------------------
    // URLS TEMPORÁRIOS DOS FICHEIROS
    // --------------------------------------------------

    const fileUrlsQuery = useQuery({
        queryKey: [
            "cms",
            "profile-files",
            firebaseUid,
            profile?.profile_image,
            profile?.cv_url,
        ],
        queryFn: () => getProfileFileUrls(profile),
        enabled:
            !!firebaseUid &&
            !!profile &&
            (!!profile.profile_image || !!profile.cv_url),
    });

    const storedImageUrl = fileUrlsQuery.data?.imageUrl || "";
    const cvPreviewUrl = fileUrlsQuery.data?.cvUrl || "";

    // --------------------------------------------------
    // PRÉ-VISUALIZAÇÃO DA IMAGEM SELECIONADA
    // --------------------------------------------------

    const imagePreviewUrl = useMemo(() => {
        if (!selectedImage) return "";

        return URL.createObjectURL(selectedImage);
    }, [selectedImage]);

    useEffect(() => {
        return () => {
            if (imagePreviewUrl) {
                URL.revokeObjectURL(imagePreviewUrl);
            }
        };
    }, [imagePreviewUrl]);

    // --------------------------------------------------
    // INVALIDAR CACHE
    // --------------------------------------------------

    const invalidateProfileQueries = async () => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ["cms", "profile"],
            }),
            queryClient.invalidateQueries({
                queryKey: ["cms", "profile-files"],
            }),
            queryClient.invalidateQueries({
                queryKey: ["profile"],
            }),
        ]);
    };

    // --------------------------------------------------
    // GUARDAR PERFIL E FICHEIROS
    // --------------------------------------------------

    const saveMutation = useMutation({
        mutationFn: async () => {
            const user = auth.currentUser;

            if (!user || user.uid !== firebaseUid) {
                throw new Error("Inicia sessão para guardar as alterações.");
            }

            const uploadedFiles = [];

            try {
                let newProfileImage = profile?.profile_image || "";
                let newCV = profile?.cv_url || "";

                // Upload da fotografia
                if (selectedImage) {
                    newProfileImage = await uploadFile({
                        bucket: STORAGE_BUCKETS.PROFILE,
                        file: selectedImage,
                        firebaseUid,
                        folder: "profile",
                        allowedTypes: IMAGE_TYPES,
                        maxSizeMB: MAX_IMAGE_SIZE,
                    });

                    uploadedFiles.push(newProfileImage);
                }

                // Upload do CV
                if (selectedCV) {
                    newCV = await uploadFile({
                        bucket: STORAGE_BUCKETS.PROFILE,
                        file: selectedCV,
                        firebaseUid,
                        folder: "documents",
                        allowedTypes: ["application/pdf"],
                        maxSizeMB: MAX_CV_SIZE,
                    });

                    uploadedFiles.push(newCV);
                }

                const savedProfile = await saveProfile({
                    firebaseUid,
                    profileData: {
                        ...formData,
                        profile_image: newProfileImage || null,
                        cv_url: newCV || null,
                    },
                });

                // Eliminar ficheiros antigos apenas depois
                // de a gravação na base de dados ter sucesso
                if (
                    profile?.profile_image &&
                    profile.profile_image !== newProfileImage
                ) {
                    await deleteFile(
                        STORAGE_BUCKETS.PROFILE,
                        profile.profile_image
                    ).catch((error) => {
                        console.warn("Não foi possível eliminar a imagem anterior:", error);
                    });
                }

                if (profile?.cv_url && profile.cv_url !== newCV) {
                    await deleteFile(
                        STORAGE_BUCKETS.PROFILE,
                        profile.cv_url
                    ).catch((error) => {
                        console.warn("Não foi possível eliminar o CV anterior:", error);
                    });
                }

                return savedProfile;
            } catch (error) {
                // Limpar uploads novos se a gravação falhar
                await Promise.all(
                    uploadedFiles.map((path) =>
                        deleteFile(STORAGE_BUCKETS.PROFILE, path).catch((cleanupError) => {
                            console.warn("Erro na limpeza do ficheiro:", cleanupError);
                        })
                    )
                );

                throw error;
            }
        },

        onSuccess: async (savedProfile) => {
            setSelectedImage(null);
            setSelectedCV(null);

            setFormData({
                full_name: savedProfile.full_name || "",
                professional_title: savedProfile.professional_title || "",
                biography: savedProfile.biography || "",
                location: savedProfile.location || "",
                email: savedProfile.email || "",
                profile_image: savedProfile.profile_image || "",
                cv_url: savedProfile.cv_url || "",
            });

            setErrorMessage("");
            setSuccessMessage("Perfil e ficheiros guardados com sucesso.");

            await invalidateProfileQueries();
        },

        onError: (error) => {
            setErrorMessage(
                error.message || "Não foi possível guardar as alterações."
            );
            setSuccessMessage("");
        },
    });

    // --------------------------------------------------
    // PUBLICAR / RETIRAR DE PUBLICAÇÃO
    // --------------------------------------------------

    const publicationMutation = useMutation({
        mutationFn: async (status) => {
            const user = auth.currentUser;

            if (!user || user.uid !== firebaseUid) {
                throw new Error("Inicia sessão para alterar a publicação.");
            }

            if (!profile?.id) {
                throw new Error("Guarda primeiro o perfil antes de o publicar.");
            }

            return updateProfileStatus({
                firebaseUid,
                status,
            });
        },

        onSuccess: async (_, status) => {
            setErrorMessage("");
            setSuccessMessage(
                status === "PUBLICADO"
                    ? "Perfil publicado com sucesso."
                    : "Perfil retirado de publicação."
            );

            await invalidateProfileQueries();
        },

        onError: (error) => {
            setErrorMessage(
                error.message || "Não foi possível alterar o estado de publicação."
            );
            setSuccessMessage("");
        },
    });

    // --------------------------------------------------
    // ALTERAÇÕES DOS CAMPOS
    // --------------------------------------------------

    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));

        setErrorMessage("");
        setSuccessMessage("");
    }

    // --------------------------------------------------
    // SELECIONAR FOTOGRAFIA
    // --------------------------------------------------

    function handleImageChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!IMAGE_TYPES.includes(file.type)) {
            setErrorMessage("Seleciona uma imagem JPG, PNG ou WebP.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_IMAGE_SIZE * 1024 * 1024) {
            setErrorMessage("A imagem não pode exceder 5 MB.");
            event.target.value = "";
            return;
        }

        setSelectedImage(file);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // --------------------------------------------------
    // SELECIONAR CV
    // --------------------------------------------------

    function handleCVChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (file.type !== "application/pdf") {
            setErrorMessage("O currículo deve estar em formato PDF.");
            event.target.value = "";
            return;
        }

        if (file.size > MAX_CV_SIZE * 1024 * 1024) {
            setErrorMessage("O CV não pode exceder 10 MB.");
            event.target.value = "";
            return;
        }

        setSelectedCV(file);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // --------------------------------------------------
    // SUBMETER FORMULÁRIO
    // --------------------------------------------------

    async function handleSubmit(event) {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        await saveMutation.mutateAsync();
    }

    // --------------------------------------------------
    // ALTERNAR PUBLICAÇÃO
    // --------------------------------------------------

    async function handleTogglePublication() {
        const nextStatus =
            profile?.status === "PUBLICADO" ? "RASCUNHO" : "PUBLICADO";

        await publicationMutation.mutateAsync(nextStatus);
    }

    // --------------------------------------------------
    // ESTADOS
    // --------------------------------------------------

    const loading =
        authLoading ||
        (!!firebaseUid && profileQuery.isLoading);

    const saving =
        saveMutation.isPending ||
        publicationMutation.isPending;

    const published = profile?.status === "PUBLICADO";

    // --------------------------------------------------
    // RESULTADO DO HOOK
    // --------------------------------------------------

    return {
        firebaseUid,

        profile,
        status: profile?.status || null,
        published,

        formData,
        setFormData,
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
        loadingFiles: fileUrlsQuery.isLoading,

        errorMessage:
            errorMessage ||
            (profileQuery.isError
                ? "Não foi possível carregar os dados do perfil."
                : fileUrlsQuery.isError
                    ? "Não foi possível carregar os ficheiros do perfil."
                    : !authLoading && !firebaseUid
                        ? "Inicia sessão para consultar e gerir o teu perfil."
                        : ""),

        successMessage,

        handleSubmit,
        handleTogglePublication,

        canPublish: !!profile?.id && !saving,
    };
}
