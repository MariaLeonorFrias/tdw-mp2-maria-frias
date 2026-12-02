
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/Firebaseconfig";
import { supabase } from "../../supabase/supabaseService";
import {
    uploadFile,
    deleteFile,
    getPublicUrl,
    STORAGE_BUCKETS
} from "../../supabase/storageService";

const emptyProject = {
    title: "",
    slug: "",
    short_description: "",
    category: "",
    year: new Date().getFullYear(),
    cover_image: "",
    technologies: "",
    project_url: "",
    github_repo_url: "",
    featured: false,
    featured_order: 0,
};

const sectionTypes = [
    { value: "text", label: "Texto" },
    { value: "image", label: "Imagem" },
    { value: "gallery", label: "Galeria" },
    { value: "text_image", label: "Texto + imagem" },
    { value: "video", label: "Vídeo" },
    { value: "link", label: "Link" },
];

const sectionExamples = {
    text: { text: "Escreve aqui o conteúdo da secção." },
    image: { url: "", alt: "", caption: "" },
    gallery: {
        images: [
            { url: "", alt: "", caption: "" },
        ],
    },
    text_image: {
        text: "",
        image_url: "",
        image_alt: "",
        image_position: "left",
    },
    video: { url: "" },
    link: { url: "", label: "" },
};

function createSlug(value) {
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function ProjetosCMS() {
    const [projects, setProjects] = useState([]);
    const [firebaseUid, setFirebaseUid] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(emptyProject);

    const [selectedProject, setSelectedProject] = useState(null);
    const [sections, setSections] = useState([]);
    const [loadingSections, setLoadingSections] = useState(false);

    const [showSectionForm, setShowSectionForm] = useState(false);
    const [editingSectionId, setEditingSectionId] = useState(null);
    const [sectionTitle, setSectionTitle] = useState("");
    const [sectionType, setSectionType] = useState("text");
    const [sectionContent, setSectionContent] = useState(
        JSON.stringify(sectionExamples.text, null, 2)
    );
    const [sectionOrder, setSectionOrder] = useState(0);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [selectedCover, setSelectedCover] = useState(null);
    const [coverPreviewUrl, setCoverPreviewUrl] = useState("");

    // pre vizualizar imagem

    function handleCoverChange(event) {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setErrorMessage("Seleciona uma imagem JPG, PNG ou WebP.");
            event.target.value = "";
            return;
        }

        if (file.size > 8 * 1024 * 1024) {
            setErrorMessage("A imagem não pode exceder 8 MB.");
            event.target.value = "";
            return;
        }

        setSelectedCover(file);
        setErrorMessage("");
        setSuccessMessage("");
    }


    useEffect(() => {
        if (selectedCover) {
            const url = URL.createObjectURL(selectedCover);
            setCoverPreviewUrl(url);

            return () => URL.revokeObjectURL(url);
        }

        if (formData.cover_image) {
            const imageUrl = formData.cover_image.startsWith("http")
                ? formData.cover_image
                : getPublicUrl(
                    STORAGE_BUCKETS.PROJECTS,
                    formData.cover_image
                );

            setCoverPreviewUrl(imageUrl);
        } else {
            setCoverPreviewUrl("");
        }
    }, [selectedCover, formData.cover_image]);

    // Verificar autenticação
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setLoading(true);
            setErrorMessage("");
            setSuccessMessage("");

            if (!user) {
                setFirebaseUid(null);
                setProjects([]);
                setErrorMessage("Inicia sessão para gerir os teus projetos.");
                setLoading(false);
                return;
            }

            setFirebaseUid(user.uid);
            await loadProjects(user.uid);
        });

        return unsubscribe;
    }, []);

    // Consultar projetos do utilizador
    async function loadProjects(uid) {
        try {
            const { data, error } = await supabase
                .from("projects")
                .select("*")
                .eq("firebase_uid", uid)
                .order("created_at", { ascending: false });

            if (error) throw error;

            setProjects(data || []);
        } catch (error) {
            console.error("Erro ao carregar projetos:", error);
            setErrorMessage("Não foi possível carregar os projetos.");
        } finally {
            setLoading(false);
        }
    }

    function handleProjectChange(event) {
        const { name, value, type, checked } = event.target;

        setFormData((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
            ...(name === "title" && !editingId
                ? { slug: createSlug(value) }
                : {}),
        }));

        setErrorMessage("");
        setSelectedCover(null);
        setSuccessMessage("");
    }

    function handleNewProject() {
        setEditingId(null);
        setFormData({
            ...emptyProject,
            featured_order: projects.length,
        });
        setShowForm(true);
        setSelectedProject(null);
        setErrorMessage("");
        setSuccessMessage("");
        setSelectedCover(null);
    }

    function handleEditProject(project) {
        setEditingId(project.id);
        setFormData({
            title: project.title || "",
            slug: project.slug || "",
            short_description: project.short_description || "",
            category: project.category || "",
            year: project.year || "",
            cover_image: project.cover_image || "",
            technologies: Array.isArray(project.technologies)
                ? project.technologies.join(", ")
                : "",
            project_url: project.project_url || "",
            github_repo_url: project.github_repo_url || "",
            featured: project.featured || false,
            featured_order: project.featured_order ?? 0,
        });

        setShowForm(true);
        setSelectedProject(null);
        setErrorMessage("");
        setSelectedCover(null);
        setSuccessMessage("");
    }

    function handleCancelProject() {
        setShowForm(false);
        setEditingId(null);
        setFormData(emptyProject);
        setErrorMessage("");
    }

    // Criar ou atualizar projeto

    async function handleProjectSubmit(event) {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid) {
            setErrorMessage("Inicia sessão para guardar as alterações.");
            return;
        }

        if (!formData.title.trim() || !formData.slug.trim()) {
            setErrorMessage("O título e o slug são obrigatórios.");
            return;
        }

        setSaving(true);

        let uploadedCoverPath = null;

        try {
            // Consultar o projeto anterior, se estivermos a editar
            const { data: previousProject, error: lookupError } =
                editingId
                    ? await supabase
                        .from("projects")
                        .select("id, cover_image")
                        .eq("id", editingId)
                        .eq("firebase_uid", user.uid)
                        .single()
                    : { data: null, error: null };

            if (lookupError) throw lookupError;

            const oldCoverPath = previousProject?.cover_image || null;

            // Preparar dados do projeto
            const projectData = {
                title: formData.title.trim(),
                slug: formData.slug.trim(),
                short_description: formData.short_description.trim(),
                category: formData.category.trim(),
                year: formData.year ? Number(formData.year) : null,

                // Manter a capa existente até existir uma nova
                cover_image: oldCoverPath,

                technologies: formData.technologies
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean),

                project_url: formData.project_url.trim(),
                github_repo_url: formData.github_repo_url.trim(),
                featured: formData.featured,
                featured_order: Number(formData.featured_order) || 0,
                firebase_uid: user.uid,
                updated_at: new Date().toISOString(),
            };

            // Criar ou atualizar o projeto
            const result = editingId
                ? await supabase
                    .from("projects")
                    .update(projectData)
                    .eq("id", editingId)
                    .eq("firebase_uid", user.uid)
                    .select()
                    .single()
                : await supabase
                    .from("projects")
                    .insert({
                        ...projectData,
                        status: "RASCUNHO",
                    })
                    .select()
                    .single();

            if (result.error) throw result.error;

            const savedProject = result.data;
            let finalCoverPath = oldCoverPath;

            // Upload de uma nova capa
            if (selectedCover) {
                uploadedCoverPath = await uploadFile({
                    bucket: STORAGE_BUCKETS.PROJECTS,
                    file: selectedCover,
                    firebaseUid: user.uid,
                    folder: `${savedProject.id}/covers`,
                    allowedTypes: [
                        "image/jpeg",
                        "image/png",
                        "image/webp"
                    ],
                    maxSizeMB: 8
                });

                // Atualizar a referência na base de dados
                const { error: imageUpdateError } = await supabase
                    .from("projects")
                    .update({
                        cover_image: uploadedCoverPath,
                        updated_at: new Date().toISOString()
                    })
                    .eq("id", savedProject.id)
                    .eq("firebase_uid", user.uid);

                if (imageUpdateError) throw imageUpdateError;

                finalCoverPath = uploadedCoverPath;

                // Eliminar capa anterior depois da atualização
                if (oldCoverPath && !oldCoverPath.startsWith("http")) {
                    await deleteFile(
                        STORAGE_BUCKETS.PROJECTS,
                        oldCoverPath
                    ).catch((error) => {
                        console.warn(
                            "Não foi possível eliminar a capa anterior:",
                            error
                        );
                    });
                }
            }

            setFormData((current) => ({
                ...current,
                cover_image: finalCoverPath || ""
            }));

            setSelectedCover(null);

            setSuccessMessage(
                editingId
                    ? "Projeto atualizado com sucesso."
                    : "Projeto criado com sucesso."
            );

            await loadProjects(user.uid);

            setShowForm(false);
            setEditingId(null);
            setFormData(emptyProject);

        } catch (error) {
            console.error("Erro ao guardar projeto:", error);

            // Se o upload funcionou mas a atualização da referência falhou,
            // eliminar o ficheiro novo para evitar ficheiros órfãos.
            if (uploadedCoverPath) {
                await deleteFile(
                    STORAGE_BUCKETS.PROJECTS,
                    uploadedCoverPath
                ).catch((cleanupError) => {
                    console.warn("Erro ao limpar a nova capa:", cleanupError);
                });
            }

            setErrorMessage(
                "Não foi possível guardar o projeto. Verifica os dados e tenta novamente."
            );

        } finally {
            setSaving(false);
        }
    }

    // Consultar secções do projeto selecionado
    async function loadSections(project) {
        setLoadingSections(true);

        try {
            // Confirmar que o projeto pertence ao utilizador
            const { data: ownedProject, error: ownerError } = await supabase
                .from("projects")
                .select("id")
                .eq("id", project.id)
                .eq("firebase_uid", firebaseUid)
                .single();

            if (ownerError) throw ownerError;
            if (!ownedProject) throw new Error("Projeto não autorizado.");

            const { data, error } = await supabase
                .from("project_sections")
                .select("*")
                .eq("project_id", project.id)
                .order("display_order", { ascending: true });

            if (error) throw error;

            setSections(data || []);
        } catch (error) {
            console.error("Erro ao carregar secções:", error);
            setErrorMessage("Não foi possível carregar as secções do projeto.");
            setSections([]);
        } finally {
            setLoadingSections(false);
        }
    }

    function resetSectionForm() {
        setShowSectionForm(false);
        setEditingSectionId(null);
        setSectionTitle("");
        setSectionType("text");
        setSectionContent(JSON.stringify(sectionExamples.text, null, 2));
        setSectionOrder(sections.length);
    }

    function handleNewSection() {
        setEditingSectionId(null);
        setSectionTitle("");
        setSectionType("text");
        setSectionContent(JSON.stringify(sectionExamples.text, null, 2));
        setSectionOrder(sections.length);
        setShowSectionForm(true);
        setErrorMessage("");
    }

    function handleSectionTypeChange(event) {
        const newType = event.target.value;
        setSectionType(newType);
        setSectionContent(
            JSON.stringify(sectionExamples[newType], null, 2)
        );
    }

    function handleEditSection(section) {
        setEditingSectionId(section.id);
        setSectionTitle(section.title || "");
        setSectionType(section.section_type);
        setSectionContent(
            JSON.stringify(section.content || {}, null, 2)
        );
        setSectionOrder(section.display_order ?? 0);
        setShowSectionForm(true);
        setErrorMessage("");
    }

    // Criar ou atualizar secção
    async function handleSectionSubmit(event) {
        event.preventDefault();

        setErrorMessage("");
        setSuccessMessage("");

        const user = auth.currentUser;

        if (!user || user.uid !== firebaseUid || !selectedProject) {
            setErrorMessage("Não foi possível validar o projeto selecionado.");
            return;
        }

        let parsedContent;

        try {
            parsedContent = JSON.parse(sectionContent);
        } catch {
            setErrorMessage("O conteúdo não é JSON válido. Corrige a estrutura antes de guardar.");
            return;
        }

        setSaving(true);

        try {
            // Confirmar novamente a propriedade do projeto
            const { data: ownedProject, error: ownerError } = await supabase
                .from("projects")
                .select("id")
                .eq("id", selectedProject.id)
                .eq("firebase_uid", user.uid)
                .single();

            if (ownerError) throw ownerError;
            if (!ownedProject) throw new Error("Projeto não autorizado.");

            const sectionData = {
                project_id: selectedProject.id,
                title: sectionTitle.trim(),
                section_type: sectionType,
                content: parsedContent,
                display_order: Number(sectionOrder) || 0,
                updated_at: new Date().toISOString(),
            };

            let result;

            if (editingSectionId) {
                result = await supabase
                    .from("project_sections")
                    .update(sectionData)
                    .eq("id", editingSectionId)
                    .eq("project_id", selectedProject.id)
                    .select()
                    .single();
            } else {
                result = await supabase
                    .from("project_sections")
                    .insert(sectionData)
                    .select()
                    .single();
            }

            if (result.error) throw result.error;

            setSuccessMessage(
                editingSectionId
                    ? "Secção atualizada com sucesso."
                    : "Secção adicionada com sucesso."
            );

            await loadSections(selectedProject);
            resetSectionForm();
        } catch (error) {
            console.error("Erro ao guardar secção:", error);
            setErrorMessage(
                "Não foi possível guardar a secção. Verifica os dados e as permissões."
            );
        } finally {
            setSaving(false);
        }
    }
    // Abrir editor de secções de um projeto
    async function handleOpenSections(project) {
        setSelectedProject(project);
        setShowForm(false);
        setShowSectionForm(false);
        setErrorMessage("");
        setSuccessMessage("");

        await loadSections(project);
    }

    const inputClass =
        "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-gray-600 focus:ring-2 focus:ring-gray-200";

    return (
        <section className="mx-auto max-w-5xl">

            {/* Cabeçalho */}
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
                        Gestão de projetos
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Gere os teus projetos e organiza o conteúdo de cada página.
                    </p>
                </div>

                {!showForm && !selectedProject && (
                    <button
                        type="button"
                        onClick={handleNewProject}
                        disabled={!firebaseUid}
                        className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
                    >
                        + Novo projeto
                    </button>
                )}
            </header>

            {/* Mensagens */}
            {errorMessage && (
                <p className="mb-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                    {errorMessage}
                </p>
            )}

            {successMessage && (
                <p className="mb-5 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
                    {successMessage}
                </p>
            )}

            {loading ? (
                <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">
                    A carregar projetos...
                </p>
            ) : selectedProject ? (

                /* Editor de secções */
                <div className="space-y-6">

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <button
                                type="button"
                                onClick={() => {
                                    setSelectedProject(null);
                                    setShowSectionForm(false);
                                    setErrorMessage("");
                                    setSuccessMessage("");
                                }}
                                className="mb-3 text-sm text-gray-500 hover:text-gray-900"
                            >
                                ← Voltar aos projetos
                            </button>

                            <h2 className="text-2xl font-semibold text-gray-900">
                                {selectedProject.title}
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Gestão das secções deste projeto.
                            </p>
                        </div>

                        {!showSectionForm && (
                            <button
                                type="button"
                                onClick={handleNewSection}
                                className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700"
                            >
                                + Nova secção
                            </button>
                        )}
                    </div>

                    {loadingSections ? (
                        <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-500">
                            A carregar secções...
                        </p>
                    ) : showSectionForm ? (

                        <form onSubmit={handleSectionSubmit} className="space-y-6">
                            <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                                <h3 className="text-base font-semibold text-gray-900">
                                    {editingSectionId ? "Editar secção" : "Nova secção"}
                                </h3>

                                <div className="mt-5 space-y-5">
                                    <div>
                                        <label htmlFor="section-title" className="text-sm font-medium text-gray-700">
                                            Título da secção
                                        </label>
                                        <input
                                            id="section-title"
                                            type="text"
                                            value={sectionTitle}
                                            onChange={(event) => setSectionTitle(event.target.value)}
                                            className={inputClass}
                                            placeholder="Ex.: Enquadramento"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="section-type" className="text-sm font-medium text-gray-700">
                                            Tipo de bloco
                                        </label>
                                        <select
                                            id="section-type"
                                            value={sectionType}
                                            onChange={handleSectionTypeChange}
                                            className={inputClass}
                                        >
                                            {sectionTypes.map((type) => (
                                                <option key={type.value} value={type.value}>
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label htmlFor="section-content" className="text-sm font-medium text-gray-700">
                                            Conteúdo (JSON)
                                        </label>
                                        <textarea
                                            id="section-content"
                                            rows={12}
                                            value={sectionContent}
                                            onChange={(event) => setSectionContent(event.target.value)}
                                            className={`${inputClass} font-mono text-xs`}
                                            spellCheck="false"
                                            required
                                        />
                                        <p className="mt-2 text-xs text-gray-500">
                                            Preenche os valores do objeto JSON. A estrutura inicial muda conforme o tipo de bloco selecionado.
                                        </p>
                                    </div>

                                    <div>
                                        <label htmlFor="section-order" className="text-sm font-medium text-gray-700">
                                            Ordem de apresentação
                                        </label>
                                        <input
                                            id="section-order"
                                            type="number"
                                            min="0"
                                            value={sectionOrder}
                                            onChange={(event) => setSectionOrder(event.target.value)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </section>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={resetSectionForm}
                                    className="rounded-md border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
                                >
                                    {saving ? "A guardar..." : "Guardar secção"}
                                </button>
                            </div>
                        </form>

                    ) : sections.length === 0 ? (

                        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
                            <h3 className="text-base font-semibold text-gray-900">
                                Ainda não existem secções
                            </h3>
                            <p className="mt-2 text-sm text-gray-500">
                                Adiciona blocos de conteúdo para construir a página deste projeto.
                            </p>
                            <button
                                type="button"
                                onClick={handleNewSection}
                                className="mt-5 rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700"
                            >
                                Adicionar primeira secção
                            </button>
                        </div>

                    ) : (

                        <div className="space-y-3">
                            {sections.map((section) => (
                                <article
                                    key={section.id}
                                    className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div>
                                            <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                                {sectionTypes.find((type) => type.value === section.section_type)?.label || section.section_type}
                                            </span>
                                            <h3 className="mt-1 font-semibold text-gray-900">
                                                {section.title}
                                            </h3>
                                            <p className="mt-1 text-xs text-gray-500">
                                                Ordem: {section.display_order}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleEditSection(section)}
                                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                            Editar
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>

            ) : showForm ? (

                /* Formulário de projeto */
                <form onSubmit={handleProjectSubmit} className="space-y-6">

                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900">
                            {editingId ? "Editar projeto" : "Novo projeto"}
                        </h2>

                        <div className="mt-5 space-y-5">
                            <div>
                                <label htmlFor="title" className="text-sm font-medium text-gray-700">
                                    Título
                                </label>
                                <input
                                    id="title"
                                    name="title"
                                    type="text"
                                    value={formData.title}
                                    onChange={handleProjectChange}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label htmlFor="slug" className="text-sm font-medium text-gray-700">
                                    Slug
                                </label>
                                <input
                                    id="slug"
                                    name="slug"
                                    type="text"
                                    value={formData.slug}
                                    onChange={handleProjectChange}
                                    className={inputClass}
                                    placeholder="nome-do-projeto"
                                    required
                                />
                                <p className="mt-1 text-xs text-gray-500">
                                    Utilizado para identificar o projeto no URL.
                                </p>
                            </div>

                            <div>
                                <label htmlFor="short_description" className="text-sm font-medium text-gray-700">
                                    Descrição resumida
                                </label>
                                <textarea
                                    id="short_description"
                                    name="short_description"
                                    rows={4}
                                    value={formData.short_description}
                                    onChange={handleProjectChange}
                                    className={inputClass}
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="category" className="text-sm font-medium text-gray-700">
                                        Categoria
                                    </label>
                                    <input
                                        id="category"
                                        name="category"
                                        type="text"
                                        value={formData.category}
                                        onChange={handleProjectChange}
                                        className={inputClass}
                                        placeholder="Ex.: UX/UI Design"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="year" className="text-sm font-medium text-gray-700">
                                        Ano
                                    </label>
                                    <input
                                        id="year"
                                        name="year"
                                        type="number"
                                        min="1900"
                                        max="2100"
                                        value={formData.year}
                                        onChange={handleProjectChange}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900">
                            Imagem e tecnologias
                        </h2>

                        <div className="mt-5 space-y-5">

                            <div>
                                <label
                                    htmlFor="cover_image"
                                    className="text-sm font-medium text-gray-700"
                                >
                                    Imagem de capa
                                </label>

                                {/* Pré-visualização */}
                                {coverPreviewUrl && (
                                    <div className="mt-3 overflow-hidden rounded-lg border border-gray-200">
                                        <img
                                            src={coverPreviewUrl}
                                            alt="Pré-visualização da capa do projeto"
                                            className="aspect-video w-full object-cover"
                                        />
                                    </div>
                                )}

                                {/* Seleção de imagem */}
                                <input
                                    id="cover_image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleCoverChange}
                                    className="mt-3 block w-full text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                                />

                                <p className="mt-2 text-xs text-gray-500">
                                    JPG, PNG ou WebP. Máximo 8 MB.
                                </p>

                                {selectedCover && (
                                    <p className="mt-2 text-xs text-green-700">
                                        Nova capa selecionada: {selectedCover.name}
                                    </p>
                                )}
                            </div>


                            <div>
                                <label htmlFor="technologies" className="text-sm font-medium text-gray-700">
                                    Tecnologias utilizadas
                                </label>
                                <input
                                    id="technologies"
                                    name="technologies"
                                    type="text"
                                    value={formData.technologies}
                                    onChange={handleProjectChange}
                                    className={inputClass}
                                    placeholder="React, Figma, Supabase"
                                />
                                <p className="mt-1 text-xs text-gray-500">
                                    Separa as tecnologias por vírgulas.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900">
                            Ligações
                        </h2>

                        <div className="mt-5 space-y-5">
                            <div>
                                <label htmlFor="project_url" className="text-sm font-medium text-gray-700">
                                    Link do projeto
                                </label>
                                <input
                                    id="project_url"
                                    name="project_url"
                                    type="url"
                                    value={formData.project_url}
                                    onChange={handleProjectChange}
                                    className={inputClass}
                                    placeholder="https://..."
                                />
                            </div>

                            <div>
                                <label htmlFor="github_repo_url" className="text-sm font-medium text-gray-700">
                                    Link do GitHub
                                </label>
                                <input
                                    id="github_repo_url"
                                    name="github_repo_url"
                                    type="url"
                                    value={formData.github_repo_url}
                                    onChange={handleProjectChange}
                                    className={inputClass}
                                    placeholder="https://github.com/..."
                                />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900">
                            Destaque
                        </h2>

                        <label className="mt-5 flex items-center gap-3 text-sm text-gray-700">
                            <input
                                type="checkbox"
                                name="featured"
                                checked={formData.featured}
                                onChange={handleProjectChange}
                                className="h-4 w-4 rounded border-gray-300"
                            />
                            Destacar este projeto no portefólio
                        </label>

                        <div className="mt-5">
                            <label htmlFor="featured_order" className="text-sm font-medium text-gray-700">
                                Ordem dos projetos destacados
                            </label>
                            <input
                                id="featured_order"
                                name="featured_order"
                                type="number"
                                min="0"
                                value={formData.featured_order}
                                onChange={handleProjectChange}
                                disabled={!formData.featured}
                                className={inputClass}
                            />
                        </div>
                    </section>

                    <div className="flex flex-wrap justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleCancelProject}
                            className="rounded-md border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
                        >
                            {saving ? "A guardar..." : "Guardar projeto"}
                        </button>
                    </div>
                </form>

            ) : (

                /* Lista de projetos */
                <div className="space-y-4">

                    {projects.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
                            <h2 className="text-base font-semibold text-gray-900">
                                Ainda não tens projetos
                            </h2>
                            <p className="mt-2 text-sm text-gray-500">
                                Adiciona o teu primeiro projeto ao portefólio.
                            </p>
                            <button
                                type="button"
                                onClick={handleNewProject}
                                className="mt-5 rounded-md bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700"
                            >
                                Adicionar primeiro projeto
                            </button>
                        </div>
                    ) : (
                        projects.map((project) => (
                            <article
                                key={project.id}
                                className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
                            >
                                {project.cover_image && (
                                    <img
                                        src={
                                            project.cover_image.startsWith("http")
                                                ? project.cover_image
                                                : getPublicUrl(
                                                    STORAGE_BUCKETS.PROJECTS,
                                                    project.cover_image
                                                )
                                        }
                                        alt={`Capa de ${project.title}`}
                                        className="mb-4 aspect-video w-full max-w-xs rounded-lg border border-gray-200 object-cover"
                                    />
                                )}
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <div className="mb-3 flex flex-wrap items-center gap-2">
                                            {project.category && (
                                                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                                                    {project.category}
                                                </span>
                                            )}

                                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                                project.status === "PUBLICADO"
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-yellow-50 text-yellow-700"
                                            }`}>
                                                {project.status || "RASCUNHO"}
                                            </span>

                                            {project.featured && (
                                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                                    Destaque
                                                </span>
                                            )}
                                        </div>

                                        <h2 className="text-lg font-semibold text-gray-900">
                                            {project.title}
                                        </h2>

                                        <p className="mt-1 text-sm text-gray-500">
                                            {project.year || "Ano não definido"}
                                        </p>

                                        {project.short_description && (
                                            <p className="mt-3 text-sm leading-6 text-gray-600">
                                                {project.short_description}
                                            </p>
                                        )}

                                        {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {project.technologies.map((technology, index) => (
                                                    <span
                                                        key={`${technology}-${index}`}
                                                        className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
                                                    >
                                                        {technology}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleOpenSections(project)}
                                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                        >
                                            Secções
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleEditProject(project)}
                                            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                                        >
                                            Editar
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))
                    )}
                </div>
            )}
        </section>
    );
}

export default ProjetosCMS;
