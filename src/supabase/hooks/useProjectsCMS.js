
import { useCallback, useEffect, useState } from "react";
import {
    useQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/Firebaseconfig";

import {
    getCMSProjects,
    saveProject,
    updateProjectStatus,
    deleteProject,
    getCMSProjectSections,
    saveProjectSection,
    deleteProjectSection,
    moveProjectSection,
} from "../services/projectsService";

// --------------------------------------------------
// COMPONENTE PRINCIPAL
// --------------------------------------------------

export default function useProjectsCMS() {
    const queryClient = useQueryClient();

    // --------------------------------------------------
    // AUTENTICAÇÃO
    // --------------------------------------------------

    const [firebaseUid, setFirebaseUid] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setFirebaseUid(user?.uid || null);
            setAuthLoading(false);
        });

        return unsubscribe;
    }, []);

    // --------------------------------------------------
    // ESTADOS LOCAIS
    // --------------------------------------------------

    const [sections, setSections] = useState([]);
    const [loadingSections, setLoadingSections] = useState(false);
    const [actionProjectId, setActionProjectId] = useState(null);

    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // --------------------------------------------------
    // MENSAGENS
    // --------------------------------------------------

    const clearMessages = useCallback(() => {
        setErrorMessage("");
        setSuccessMessage("");
    }, []);

    // --------------------------------------------------
    // VALIDAR UTILIZADOR
    // --------------------------------------------------

    const getAuthenticatedUid = useCallback(() => {
        const user = auth.currentUser;

        if (!user || !firebaseUid || user.uid !== firebaseUid) {
            throw new Error("Não foi possível validar a sessão.");
        }

        return user.uid;
    }, [firebaseUid]);

    // --------------------------------------------------
    // CACHE DOS PROJETOS DO CMS
    // --------------------------------------------------

    const projectsQuery = useQuery({
        queryKey: ["cms", "projects", firebaseUid],
        queryFn: () => getCMSProjects(firebaseUid),
        enabled: !!firebaseUid && !authLoading,
    });

    // --------------------------------------------------
    // ATUALIZAR CACHE DOS PROJETOS
    // --------------------------------------------------

    const invalidateProjectQueries = useCallback(async () => {
        await Promise.all([
            queryClient.invalidateQueries({
                queryKey: ["cms", "projects"],
            }),

            queryClient.invalidateQueries({
                queryKey: ["projects"],
            }),

            queryClient.invalidateQueries({
                queryKey: ["project"],
            }),

            queryClient.invalidateQueries({
                queryKey: ["cms", "project-sections"],
            }),

            queryClient.invalidateQueries({
                queryKey: ["project-sections"],
            }),
        ]);
    }, [queryClient]);

    // --------------------------------------------------
    // CRIAR / ATUALIZAR PROJETO
    // --------------------------------------------------

    const saveProjectMutation = useMutation({
        mutationFn: async ({
                               projectId = null,
                               projectData,
                               coverFile = null,
                           }) => {
            const uid = getAuthenticatedUid();

            return saveProject({
                projectId,
                firebaseUid: uid,
                projectData,
                coverFile,
            });
        },

        onSuccess: invalidateProjectQueries,
    });

    const handleSaveProject = useCallback(
        async ({ projectId = null, projectData, coverFile = null }) => {
            try {
                clearMessages();

                const savedProject = await saveProjectMutation.mutateAsync({
                    projectId,
                    projectData,
                    coverFile,
                });

                setSuccessMessage(
                    projectId
                        ? "Projeto atualizado com sucesso."
                        : "Projeto criado com sucesso."
                );

                return savedProject;
            } catch (error) {
                console.error("Erro ao guardar projeto:", error);

                setErrorMessage(
                    error?.message ||
                    "Não foi possível guardar o projeto. Verifica os dados e tenta novamente."
                );

                throw error;
            }
        },
        [saveProjectMutation, clearMessages]
    );

    // --------------------------------------------------
    // PUBLICAR / RETIRAR PROJETO
    // --------------------------------------------------

    const publicationMutation = useMutation({
        mutationFn: async ({ project, nextStatus }) => {
            const uid = getAuthenticatedUid();

            return updateProjectStatus(project.id, uid, nextStatus);
        },

        onSuccess: invalidateProjectQueries,
    });

    const handleTogglePublication = useCallback(
        async (project) => {
            try {
                const nextStatus =
                    project.status === "PUBLICADO" ? "RASCUNHO" : "PUBLICADO";

                const confirmation =
                    nextStatus === "PUBLICADO"
                        ? `Queres publicar "${project.title}"? O projeto ficará visível no portefólio.`
                        : `Queres retirar "${project.title}" do portefólio? O conteúdo continuará guardado como rascunho.`;

                if (!window.confirm(confirmation)) return;

                setActionProjectId(project.id);
                clearMessages();

                await publicationMutation.mutateAsync({
                    project,
                    nextStatus,
                });

                setSuccessMessage(
                    nextStatus === "PUBLICADO"
                        ? "Projeto publicado com sucesso."
                        : "Projeto retirado do portefólio e guardado como rascunho."
                );

                return nextStatus;
            } catch (error) {
                console.error("Erro ao alterar publicação:", error);

                setErrorMessage(
                    error?.message || "Não foi possível alterar o estado de publicação."
                );
            } finally {
                setActionProjectId(null);
            }
        },
        [publicationMutation, clearMessages]
    );

    // --------------------------------------------------
    // ELIMINAR PROJETO
    // --------------------------------------------------

    const deleteProjectMutation = useMutation({
        mutationFn: async (project) => {
            const uid = getAuthenticatedUid();

            return deleteProject(project.id, uid);
        },

        onSuccess: invalidateProjectQueries,
    });

    const handleDeleteProject = useCallback(
        async (project) => {
            try {
                const confirmation = window.confirm(
                    `Tens a certeza de que queres eliminar "${project.title}"? Esta ação é permanente e as respetivas secções também serão eliminadas.`
                );

                if (!confirmation) return;

                setActionProjectId(project.id);
                clearMessages();

                await deleteProjectMutation.mutateAsync(project);

                setSuccessMessage("Projeto eliminado com sucesso.");
            } catch (error) {
                console.error("Erro ao eliminar projeto:", error);

                setErrorMessage(
                    error?.message || "Não foi possível eliminar o projeto."
                );
            } finally {
                setActionProjectId(null);
            }
        },
        [deleteProjectMutation, clearMessages]
    );

    // --------------------------------------------------
    // CONSULTAR SECÇÕES
    // --------------------------------------------------

    const loadSections = useCallback(
        async (projectId) => {
            try {
                const uid = getAuthenticatedUid();

                setLoadingSections(true);
                setErrorMessage("");

                const data = await queryClient.fetchQuery({
                    queryKey: ["cms", "project-sections", uid, projectId],

                    queryFn: () => getCMSProjectSections(projectId, uid),

                    staleTime: 0,
                });

                setSections(data);

                return data;
            } catch (error) {
                console.error("Erro ao carregar secções:", error);

                setSections([]);
                setErrorMessage(
                    "Não foi possível carregar as secções do projeto."
                );

                throw error;
            } finally {
                setLoadingSections(false);
            }
        },
        [getAuthenticatedUid, queryClient]
    );

    // --------------------------------------------------
    // CRIAR / ATUALIZAR SECÇÃO
    // --------------------------------------------------

    const saveSectionMutation = useMutation({
        mutationFn: async ({
                               sectionId = null,
                               projectId,
                               sectionData,
                               sectionImageFile = null,
                           }) => {
            const uid = getAuthenticatedUid();

            return saveProjectSection({
                sectionId,
                projectId,
                firebaseUid: uid,
                sectionData,
                sectionImageFile,
            });
        },

        onSuccess: invalidateProjectQueries,
    });

    const handleSaveSection = useCallback(
        async ({
                   sectionId = null,
                   projectId,
                   sectionData,
                   sectionImageFile = null,
               }) => {
            try {
                clearMessages();

                const savedSection = await saveSectionMutation.mutateAsync({
                    sectionId,
                    projectId,
                    sectionData,
                    sectionImageFile,
                });

                await loadSections(projectId);

                setSuccessMessage(
                    sectionId
                        ? "Secção atualizada com sucesso."
                        : "Secção adicionada com sucesso."
                );

                return savedSection;
            } catch (error) {
                console.error("Erro ao guardar secção:", error);

                setErrorMessage(
                    error?.message ||
                    "Não foi possível guardar a secção. Verifica os dados e as permissões."
                );

                throw error;
            }
        },
        [saveSectionMutation, loadSections, clearMessages]
    );

    // --------------------------------------------------
    // ELIMINAR SECÇÃO
    // --------------------------------------------------

    const deleteSectionMutation = useMutation({
        mutationFn: async ({ sectionId, projectId }) => {
            const uid = getAuthenticatedUid();

            return deleteProjectSection({
                sectionId,
                projectId,
                firebaseUid: uid,
            });
        },

        onSuccess: invalidateProjectQueries,
    });

    const handleDeleteSection = useCallback(
        async ({ sectionId, projectId }) => {
            try {
                clearMessages();

                await deleteSectionMutation.mutateAsync({
                    sectionId,
                    projectId,
                });

                await loadSections(projectId);

                setSuccessMessage("Secção eliminada com sucesso.");
            } catch (error) {
                console.error("Erro ao eliminar secção:", error);

                setErrorMessage(
                    error?.message || "Não foi possível eliminar a secção."
                );

                throw error;
            }
        },
        [deleteSectionMutation, loadSections, clearMessages]
    );

    // --------------------------------------------------
    // REORDENAR SECÇÕES
    // --------------------------------------------------

    const moveSectionMutation = useMutation({
        mutationFn: async ({ sectionId, projectId, direction }) => {
            const uid = getAuthenticatedUid();

            return moveProjectSection({
                sectionId,
                projectId,
                firebaseUid: uid,
                direction,
            });
        },

        onSuccess: invalidateProjectQueries,
    });

    const handleMoveSection = useCallback(
        async ({ sectionId, projectId, direction }) => {
            try {
                clearMessages();

                await moveSectionMutation.mutateAsync({
                    sectionId,
                    projectId,
                    direction,
                });

                await loadSections(projectId);

                setSuccessMessage("Ordem das secções atualizada.");
            } catch (error) {
                console.error("Erro ao reordenar secções:", error);

                setErrorMessage(
                    error?.message || "Não foi possível alterar a ordem das secções."
                );

                throw error;
            }
        },
        [moveSectionMutation, loadSections, clearMessages]
    );

    // --------------------------------------------------
    // ERROS DE CONSULTA
    // --------------------------------------------------

    useEffect(() => {
        if (projectsQuery.isError) {
            console.error("Erro ao carregar projetos:", projectsQuery.error);

            setErrorMessage("Não foi possível carregar os projetos.");
        }
    }, [projectsQuery.isError, projectsQuery.error]);

    // --------------------------------------------------
    // VALORES DISPONIBILIZADOS À PÁGINA
    // --------------------------------------------------

    const saving =
        saveProjectMutation.isPending ||
        saveSectionMutation.isPending ||
        deleteSectionMutation.isPending ||
        moveSectionMutation.isPending;

    const loading =
        authLoading ||
        (!!firebaseUid && projectsQuery.isLoading);

    return {
        firebaseUid,

        projects: projectsQuery.data ?? [],
        sections,

        loading,
        loadingSections,
        saving,
        actionProjectId,

        errorMessage,
        successMessage,

        setErrorMessage,
        setSuccessMessage,
        clearMessages,

        loadProjects: projectsQuery.refetch,
        loadSections,

        handleSaveProject,
        handleTogglePublication,
        handleDeleteProject,
        handleSaveSection,
        handleDeleteSection,
        handleMoveSection,
    };
}
