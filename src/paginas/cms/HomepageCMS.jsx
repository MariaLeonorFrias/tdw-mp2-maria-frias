import { useEffect, useState } from "react";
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
    hero_title: "",
    hero_subtitle: "",
    introduction: "",
    hero_image: "",
};

const allowedImageTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
];

function HomepageCMS() {
    const [formData, setFormData] = useState(emptyForm);

    const [firebaseUid, setFirebaseUid] = useState(null);
    const [homepageId, setHomepageId] = useState(null);
    const [status, setStatus] = useState("RASCUNHO");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Gestão da imagem
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);

    // Obter URL da imagem
    function getImageUrl(imagePath) {
        if (!imagePath) return null;

        // Compatibilidade com URLs antigos
        if (
            imagePath.startsWith("http://") ||
            imagePath.startsWith("https://")
        ) {
            return imagePath;
        }

        return getPublicUrl(
            STORAGE_BUCKETS.HOMEPAGE,
            imagePath
        );
    }

    // Verificar autenticação e carregar homepage
    useEffect(() => {
        let isMounted = true;

        async function loadHomepage(uid) {
            try {
                const { data, error } = await supabase
                    .from("homepage")
                    .select(
                        "id, hero_title, hero_subtitle, introduction, hero_image, status"
                    )
                    .eq("firebase_uid", uid)
                    .maybeSingle();

                console.log("Utilizador Firebase:", uid);
                console.log("Dados Homepage:", data);
                console.log("Erro Supabase:", error);

                if (error) throw error;

                if (!isMounted) return;

                if (data) {
                    setHomepageId(data.id);
                    setStatus(data.status || "RASCUNHO");

                    setFormData({
                        hero_title: data.hero_title || "",
                        hero_subtitle: data.hero_subtitle || "",
                        introduction: data.introduction || "",
                        hero_image: data.hero_image || "",
                    });

                    setImagePreview(
                        getImageUrl(data.hero_image)
                    );
                    console.log(
                        "URL da imagem:",
                        getImageUrl(data.hero_image)
                    );
                } else {
                    setHomepageId(null);
                    setStatus("RASCUNHO");
                    setFormData(emptyForm);
                    setImagePreview(null);
                }

                setImageFile(null);
                setRemoveImage(false);

            } catch (error) {
                console.error(
                    "Erro ao carregar Homepage:",
                    error
                );

                if (isMounted) {
                    setErrorMessage(
                        "Não foi possível carregar os conteúdos da Homepage."
                    );
                }

            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        const unsubscribe = onAuthStateChanged(
            auth,
            async (user) => {
                if (!isMounted) return;

                setLoading(true);
                setErrorMessage("");
                setSuccessMessage("");

                if (!user) {
                    setFirebaseUid(null);
                    setHomepageId(null);
                    setFormData(emptyForm);
                    setImageFile(null);
                    setImagePreview(null);
                    setRemoveImage(false);

                    setErrorMessage(
                        "Inicia sessão para gerir a Homepage."
                    );

                    setLoading(false);
                    return;
                }

                setFirebaseUid(user.uid);

                await loadHomepage(user.uid);
            }
        );

        return () => {
            isMounted = false;
            unsubscribe();
        };
    }, []);

    // Atualizar campos do formulário
    function handleChange(event) {
        const { name, value } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: value,
        }));

        setErrorMessage("");
        setSuccessMessage("");
    }    // Selecionar imagem
    function handleImageChange(event) {
        const file = event.target.files?.[0];

        // Permitir selecionar novamente o mesmo ficheiro
        event.target.value = "";

        if (!file) return;

        if (!allowedImageTypes.includes(file.type)) {
            setErrorMessage(
                "Formato não permitido. Utiliza JPG, PNG ou WEBP."
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrorMessage(
                "A imagem não pode exceder 5 MB."
            );
            return;
        }

        // Libertar pré-visualização temporária anterior
        if (imagePreview?.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setRemoveImage(false);

        setErrorMessage("");
        setSuccessMessage("");
    }

    // Remover imagem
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

    // Verificar se é um caminho do Supabase Storage
    function isStoragePath(path) {
        if (!path) return false;

        return (
            !path.startsWith("http://") &&
            !path.startsWith("https://")
        );
    }

    // Guardar conteúdos da Homepage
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

        setSaving(true);

        let uploadedImagePath = null;
        const previousImagePath = formData.hero_image;

        try {
            let heroImagePath = previousImagePath;

            // Upload de uma nova imagem
            if (imageFile) {
                uploadedImagePath = await uploadFile({
                    bucket: STORAGE_BUCKETS.HOMEPAGE,
                    file: imageFile,
                    firebaseUid: user.uid,
                    folder: "hero",
                    allowedTypes: allowedImageTypes,
                    maxSizeMB: 5,
                });

                heroImagePath = uploadedImagePath;
            }

            // Remover imagem existente
            if (removeImage) {
                heroImagePath = null;
            }

            const homepageData = {
                hero_title: formData.hero_title,
                hero_subtitle: formData.hero_subtitle,
                introduction: formData.introduction,
                hero_image: heroImagePath,
                firebase_uid: user.uid,
                updated_at: new Date().toISOString(),
            };

            let result;

            if (homepageId) {
                // Atualizar registo existente
                result = await supabase
                    .from("homepage")
                    .update(homepageData)
                    .eq("id", homepageId)
                    .eq("firebase_uid", user.uid)
                    .select("id, status")
                    .single();

            } else {
                // Criar primeiro registo
                result = await supabase
                    .from("homepage")
                    .insert({
                        ...homepageData,
                        status: "RASCUNHO",
                    })
                    .select("id, status")
                    .single();
            }

            if (result.error) {
                throw result.error;
            }

            // Eliminar imagem anterior depois de guardar
            const imageWasChanged =
                previousImagePath &&
                (imageFile || removeImage);

            if (
                imageWasChanged &&
                isStoragePath(previousImagePath)
            ) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.HOMEPAGE,
                        previousImagePath
                    );
                } catch (deleteError) {
                    console.error(
                        "Não foi possível eliminar a imagem anterior:",
                        deleteError
                    );
                }
            }

            setHomepageId(result.data.id);
            setStatus(result.data.status || "RASCUNHO");

            setFormData((current) => ({
                ...current,
                hero_image: heroImagePath || "",
            }));

            setImagePreview(
                heroImagePath
                    ? getImageUrl(heroImagePath)
                    : null
            );

            setImageFile(null);
            setRemoveImage(false);

            setSuccessMessage(
                "Conteúdos da Homepage guardados com sucesso."
            );

        } catch (error) {
            console.error(
                "Erro ao guardar Homepage:",
                error
            );

            // Limpar upload se a gravação falhar
            if (uploadedImagePath) {
                try {
                    await deleteFile(
                        STORAGE_BUCKETS.HOMEPAGE,
                        uploadedImagePath
                    );
                } catch (deleteError) {
                    console.error(
                        "Não foi possível eliminar a imagem enviada:",
                        deleteError
                    );
                }
            }

            setErrorMessage(
                error.message ||
                "Não foi possível guardar os conteúdos. Verifica os dados e tenta novamente."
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
            <header className="mb-8">
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                        Gestão da Homepage
                    </h1>

                    {!loading && (
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                                status === "PUBLICADO"
                                    ? "bg-green-50 text-green-700"
                                    : "bg-yellow-50 text-yellow-700"
                            }`}
                        >
                            {status}
                        </span>
                    )}
                </div>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    Gere os conteúdos de apresentação e a imagem principal da página inicial.
                </p>
            </header>

            {/* Carregamento */}
            {loading ? (
                <p
                    className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500"
                    role="status"
                >
                    A carregar os conteúdos da Homepage...
                </p>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="space-y-6"
                >                    {/* Apresentação */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

                        <div className="mb-5">
                            <h2 className="text-base font-semibold text-gray-900">
                                Apresentação principal
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Conteúdos que aparecem na primeira secção da Homepage.
                            </p>
                        </div>

                        <div className="space-y-5">

                            <div>
                                <label
                                    htmlFor="hero_title"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Título principal
                                </label>

                                <input
                                    id="hero_title"
                                    name="hero_title"
                                    type="text"
                                    value={formData.hero_title}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Ex.: O meu Portefólio"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="hero_subtitle"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Subtítulo
                                </label>

                                <input
                                    id="hero_subtitle"
                                    name="hero_subtitle"
                                    type="text"
                                    value={formData.hero_subtitle}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Ex.: Olá, eu sou a Maria Leonor Frias."
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="introduction"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Texto introdutório
                                </label>

                                <textarea
                                    id="introduction"
                                    name="introduction"
                                    rows={4}
                                    value={formData.introduction}
                                    onChange={handleChange}
                                    className={inputClass}
                                    placeholder="Escreve uma breve apresentação..."
                                />
                            </div>

                        </div>
                    </section>

                    {/* Imagem principal */}
                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">

                        <div className="mb-5">
                            <h2 className="text-base font-semibold text-gray-900">
                                Imagem principal
                            </h2>

                            <p className="mt-1 text-sm text-gray-500">
                                Fotografia apresentada junto ao título da Homepage.
                            </p>
                        </div>

                        {imagePreview ? (
                            <div className="space-y-4">

                                <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                                    <img
                                        src={imagePreview}
                                        alt="Pré-visualização da imagem principal"
                                        className="max-h-80 w-full object-contain"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-3">

                                    <label
                                        htmlFor="hero-image-upload"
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
                                htmlFor="hero-image-upload"
                                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center transition hover:border-gray-500 hover:bg-gray-100"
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
                            id="hero-image-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            className="sr-only"
                        />

                        <p className="mt-3 text-xs text-gray-500">
                            A imagem é opcional. Podes substituí-la ou removê-la sempre que quiseres.
                        </p>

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

                    {/* Ações */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving || !firebaseUid}
                            className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving
                                ? "A guardar..."
                                : "Guardar alterações"}
                        </button>
                    </div>

                </form>
            )}
        </section>
    );
}

export default HomepageCMS;