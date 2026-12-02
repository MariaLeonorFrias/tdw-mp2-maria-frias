
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../../firebase/Firebaseconfig";
import { supabase } from "../../supabase/supabaseService";

import {
    uploadFile,
    deleteFile,
    getSignedUrl,
    STORAGE_BUCKETS
} from "../../supabase/storageService";

const emptyForm = {
    full_name: "",
    professional_title: "",
    biography: "",
    location: "",
    email: "",
    profile_image: "",
    cv_url: "",
};

function PerfilCMS() {
    const [formData, setFormData] = useState(emptyForm);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const [firebaseUid, setFirebaseUid] = useState(null);

    // Ficheiros selecionados
    const [selectedImage, setSelectedImage] = useState(null);
    const [selectedCV, setSelectedCV] = useState(null);

    // URLs temporárias para apresentação
    const [storedImageUrl, setStoredImageUrl] = useState("");
    const [imagePreviewUrl, setImagePreviewUrl] = useState("");
    const [cvPreviewUrl, setCvPreviewUrl] = useState("");

    // Pré-visualização da imagem selecionada
    useEffect(() => {
        if (!selectedImage) {
            setImagePreviewUrl("");
            return;
        }

        const url = URL.createObjectURL(selectedImage);
        setImagePreviewUrl(url);

        return () => URL.revokeObjectURL(url);
    }, [selectedImage]);

    // Carregar perfil
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            setErrorMessage("");
            setSuccessMessage("");

            if (!user) {
                setFirebaseUid(null);
                setFormData(emptyForm);
                setStoredImageUrl("");
                setCvPreviewUrl("");
                setSelectedImage(null);
                setSelectedCV(null);
                setLoading(false);

                setErrorMessage(
                    "Inicia sessão para consultar e gerir o teu perfil."
                );

                return;
            }

            setFirebaseUid(user.uid);

            try {
                const { data, error } = await supabase
                    .from("profiles")
                    .select(`
                        id,
                        full_name,
                        professional_title,
                        biography,
                        location,
                        email,
                        profile_image,
                        cv_url
                    `)
                    .eq("firebase_uid", user.uid)
                    .maybeSingle();

                if (error) throw error;

                if (data) {
                    setFormData({
                        full_name: data.full_name || "",
                        professional_title: data.professional_title || "",
                        biography: data.biography || "",
                        location: data.location || "",
                        email: data.email || "",
                        profile_image: data.profile_image || "",
                        cv_url: data.cv_url || "",
                    });

                    // Gerar URL temporária da fotografia privada
                    if (data.profile_image) {
                        const imageUrl = await getSignedUrl(
                            STORAGE_BUCKETS.PROFILE,
                            data.profile_image
                        );

                        setStoredImageUrl(imageUrl);
                    } else {
                        setStoredImageUrl("");
                    }

                    // Gerar URL temporária do CV
                    if (data.cv_url) {
                        const cvUrl = await getSignedUrl(
                            STORAGE_BUCKETS.PROFILE,
                            data.cv_url
                        );

                        setCvPreviewUrl(cvUrl);
                    } else {
                        setCvPreviewUrl("");
                    }
                } else {
                    setFormData(emptyForm);
                    setStoredImageUrl("");
                    setCvPreviewUrl("");
                }

                setSelectedImage(null);
                setSelectedCV(null);

            } catch (error) {
                console.error("Erro ao carregar perfil:", error);

                setErrorMessage(
                    "Não foi possível carregar os dados do perfil."
                );
            } finally {
                setLoading(false);
            }
        });

        return unsubscribe;
    }, []);

    // Alterações dos campos de texto
    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value
        }));

        setErrorMessage("");
        setSuccessMessage("");
    }

    // Selecionar fotografia
    function handleImageChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setErrorMessage("Seleciona uma imagem JPG, PNG ou WebP.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrorMessage("A imagem não pode exceder 5 MB.");
            event.target.value = "";
            return;
        }

        setSelectedImage(file);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // Selecionar CV
    function handleCVChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (file.type !== "application/pdf") {
            setErrorMessage("O currículo deve estar em formato PDF.");
            event.target.value = "";
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setErrorMessage("O CV não pode exceder 10 MB.");
            event.target.value = "";
            return;
        }

        setSelectedCV(file);
        setErrorMessage("");
        setSuccessMessage("");
    }

    // Guardar perfil e ficheiros
    async function handleSubmit(event) {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid) {
            setErrorMessage("Inicia sessão para guardar as alterações.");
            return;
        }

        setSaving(true);

        const uploadedFiles = [];

        try {
            // Consultar perfil existente
            const { data: existingProfile, error: lookupError } =
                await supabase
                    .from("profiles")
                    .select("id, profile_image, cv_url")
                    .eq("firebase_uid", user.uid)
                    .maybeSingle();

            if (lookupError) throw lookupError;

            let newProfileImage = existingProfile?.profile_image || "";
            let newCV = existingProfile?.cv_url || "";

            // Upload da fotografia
            if (selectedImage) {
                newProfileImage = await uploadFile({
                    bucket: STORAGE_BUCKETS.PROFILE,
                    file: selectedImage,
                    firebaseUid: user.uid,
                    folder: "profile",
                    allowedTypes: [
                        "image/jpeg",
                        "image/png",
                        "image/webp"
                    ],
                    maxSizeMB: 5
                });

                uploadedFiles.push({
                    bucket: STORAGE_BUCKETS.PROFILE,
                    path: newProfileImage
                });
            }

            // Upload do CV
            if (selectedCV) {
                newCV = await uploadFile({
                    bucket: STORAGE_BUCKETS.PROFILE,
                    file: selectedCV,
                    firebaseUid: user.uid,
                    folder: "documents",
                    allowedTypes: ["application/pdf"],
                    maxSizeMB: 10
                });

                uploadedFiles.push({
                    bucket: STORAGE_BUCKETS.PROFILE,
                    path: newCV
                });
            }

            // Preparar dados para a tabela
            const profileData = {
                ...formData,
                profile_image: newProfileImage || null,
                cv_url: newCV || null,
                firebase_uid: user.uid,
                updated_at: new Date().toISOString(),
            };

            // Atualizar ou criar perfil
            const result = existingProfile
                ? await supabase
                    .from("profiles")
                    .update(profileData)
                    .eq("id", existingProfile.id)
                    .select("id")
                    .single()
                : await supabase
                    .from("profiles")
                    .insert({
                        ...profileData,
                        status: "RASCUNHO"
                    })
                    .select("id")
                    .single();

            if (result.error) throw result.error;

            // Atualizar estado local
            setFormData((current) => ({
                ...current,
                profile_image: newProfileImage,
                cv_url: newCV
            }));

            // Gerar novas URLs temporárias
            if (newProfileImage) {
                const url = await getSignedUrl(
                    STORAGE_BUCKETS.PROFILE,
                    newProfileImage
                );

                setStoredImageUrl(url);
            }

            if (newCV) {
                const url = await getSignedUrl(
                    STORAGE_BUCKETS.PROFILE,
                    newCV
                );

                setCvPreviewUrl(url);
            }

            setSelectedImage(null);
            setSelectedCV(null);

            // Eliminar ficheiros anteriores apenas depois
            // de a atualização da base de dados ter sucesso
            if (
                existingProfile?.profile_image &&
                existingProfile.profile_image !== newProfileImage
            ) {
                await deleteFile(
                    STORAGE_BUCKETS.PROFILE,
                    existingProfile.profile_image
                ).catch((error) =>
                    console.warn("Não foi possível eliminar a imagem anterior:", error)
                );
            }

            if (
                existingProfile?.cv_url &&
                existingProfile.cv_url !== newCV
            ) {
                await deleteFile(
                    STORAGE_BUCKETS.PROFILE,
                    existingProfile.cv_url
                ).catch((error) =>
                    console.warn("Não foi possível eliminar o CV anterior:", error)
                );
            }

            setSuccessMessage("Perfil e ficheiros guardados com sucesso.");

        } catch (error) {
            console.error("Erro ao guardar perfil:", error);

            // Limpar uploads novos se a gravação falhar
            await Promise.all(
                uploadedFiles.map(({ bucket, path }) =>
                    deleteFile(bucket, path).catch((cleanupError) =>
                        console.warn("Erro na limpeza do ficheiro:", cleanupError)
                    )
                )
            );

            setErrorMessage(
                "Não foi possível guardar as alterações. Tenta novamente."
            );

        } finally {
            setSaving(false);
        }
    }

    const inputClass =
        "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-600 focus:ring-2 focus:ring-gray-200";

    const displayedImage = imagePreviewUrl || storedImageUrl;

    return (
        <section className="mx-auto max-w-3xl">

            <header className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                    Gestão do perfil
                </h1>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    Gere os dados profissionais e de contacto apresentados
                    no teu portefólio.
                </p>
            </header>

            {loading ? (
                <p
                    className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500"
                    role="status"
                >
                    A carregar os dados do perfil...
                </p>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Fotografia e CV */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

                        <h2 className="text-base font-semibold text-gray-900">
                            Imagem e currículo
                        </h2>

                        {/* Fotografia */}
                        <div className="mt-5">
                            <label className="text-sm font-medium text-gray-700">
                                Fotografia de perfil
                            </label>

                            <div className="mt-3 flex items-center gap-5">

                                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border border-gray-200 bg-gray-100">
                                    {displayedImage ? (
                                        <img
                                            src={displayedImage}
                                            alt="Pré-visualização do perfil"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-xs text-gray-400">
                                            Sem imagem
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1">
                                    <input
                                        id="profile_image"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                        className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                                    />

                                    <p className="mt-2 text-xs text-gray-500">
                                        JPG, PNG ou WebP. Máximo 5 MB.
                                    </p>

                                    {selectedImage && (
                                        <p className="mt-2 text-xs text-green-700">
                                            Nova imagem selecionada: {selectedImage.name}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* CV */}
                        <div className="mt-6 border-t border-gray-100 pt-5">
                            <label
                                htmlFor="cv_file"
                                className="text-sm font-medium text-gray-700"
                            >
                                Curriculum Vitae
                            </label>

                            {formData.cv_url && (
                                <div className="mt-3 flex items-center gap-3 rounded-md border border-gray-200 bg-gray-50 p-3">
                                    <span className="text-xl">📄</span>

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
                                            className="text-sm font-medium text-blue-600 hover:underline"
                                        >
                                            Consultar
                                        </a>
                                    )}
                                </div>
                            )}

                            <input
                                id="cv_file"
                                type="file"
                                accept="application/pdf,.pdf"
                                onChange={handleCVChange}
                                className="mt-3 block w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                            />

                            <p className="mt-2 text-xs text-gray-500">
                                Documento PDF. Máximo 10 MB.
                            </p>

                            {selectedCV && (
                                <p className="mt-2 text-xs text-green-700">
                                    Novo CV selecionado: {selectedCV.name}
                                </p>
                            )}
                        </div>

                    </section>

                    {/* Informação profissional */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

                        <h2 className="text-base font-semibold text-gray-900">
                            Informação profissional
                        </h2>

                        <div className="mt-5 space-y-5">

                            <div>
                                <label htmlFor="full_name" className="text-sm font-medium text-gray-700">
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
                                <label htmlFor="professional_title" className="text-sm font-medium text-gray-700">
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
                                <label htmlFor="biography" className="text-sm font-medium text-gray-700">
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

                    {/* Contacto */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

                        <h2 className="text-base font-semibold text-gray-900">
                            Contacto
                        </h2>

                        <div className="mt-5 space-y-5">

                            <div>
                                <label htmlFor="location" className="text-sm font-medium text-gray-700">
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
                                    placeholder="Ex.: Lisboa, Portugal"
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className="text-sm font-medium text-gray-700">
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

                    {/* Mensagens */}
                    {errorMessage && (
                        <p
                            className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700"
                            role="alert"
                        >
                            {errorMessage}
                        </p>
                    )}

                    {successMessage && (
                        <p
                            className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700"
                            role="status"
                        >
                            {successMessage}
                        </p>
                    )}

                    {/* Guardar */}
                    <div className="flex justify-end">

                        <button
                            type="submit"
                            disabled={saving || !firebaseUid}
                            className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? "A guardar..." : "Guardar alterações"}
                        </button>

                    </div>

                </form>
            )}

        </section>
    );
}

export default PerfilCMS;
