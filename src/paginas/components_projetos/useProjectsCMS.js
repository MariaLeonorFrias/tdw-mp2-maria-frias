
import { useCallback, useEffect, useState } from "react";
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
} from "../../supabase/services/projectsService";

export default function useProjectsCMS() {
    const [firebaseUid, setFirebaseUid] = useState(null);

    const [projects, setProjects] = useState([]);
    const [sections, setSections] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadingSections, setLoadingSections] = useState(false);
    const [saving, setSaving] = useState(false);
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
    // CONSULTAR PROJETOS
    // --------------------------------------------------

    const loadProjects = useCallback(async (uid) => {
        if (!uid) {
            setProjects([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setErrorMessage("");

            const data = await getCMSProjects(uid);

            setProjects(data);
        } catch (error) {
            console.error("Erro ao carregar projetos:", error);
            setErrorMessage("Não foi possível carregar os projetos.");
        } finally {
            setLoading(false);
        }
    }, []);

    // --------------------------------------------------
    // AUTENTICAÇÃO
    // --------------------------------------------------

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            clearMessages();

            if (!user) {
                setFirebaseUid(null);
                setProjects([]);
                setSections([]);
                setErrorMessage("Inicia sessão para gerir os teus projetos.");
                setLoading(false);
                return;
            }

            setFirebaseUid(user.uid);
            await loadProjects(user.uid);
        });

        return unsubscribe;
    }, [clearMessages, loadProjects]);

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
    // CRIAR / ATUALIZAR PROJETO
    // --------------------------------------------------

    const handleSaveProject = useCallback(async ({
                                                     projectId = null,
                                                     projectData,
                                                     coverFile = null,
                                                 }) => {
        try {
            const uid = getAuthenticatedUid();

            setSaving(true);
            clearMessages();

            const savedProject = await saveProject({
                projectId,
                firebaseUid: uid,
                projectData,
                coverFile,
            });

            await loadProjects(uid);

            setSuccessMessage(
                projectId
                    ? "Projeto atualizado com sucesso."
                    : "Projeto criado com sucesso."
            );

            return savedProject;
        } catch (error) {
            console.error("Erro ao guardar projeto:", error);

            setErrorMessage(
                "Não foi possível guardar o projeto. Verifica os dados e tenta novamente."
            );

            throw error;
        } finally {
            setSaving(false);
        }
    }, [getAuthenticatedUid, clearMessages, loadProjects]);

    // --------------------------------------------------
    // PUBLICAR / RETIRAR PROJETO
    // --------------------------------------------------

    const handleTogglePublication = useCallback(async (project) => {
        try {
            const uid = getAuthenticatedUid();

            const nextStatus =
                project.status === "PUBLICADO" ? "RASCUNHO" : "PUBLICADO";

            const confirmation =
                nextStatus === "PUBLICADO"
                    ? `Queres publicar "${project.title}"? O projeto ficará visível no portefólio.`
                    : `Queres retirar "${project.title}" do portefólio? O conteúdo continuará guardado como rascunho.`;

            if (!window.confirm(confirmation)) return;

            setActionProjectId(project.id);
            clearMessages();

            await updateProjectStatus(project.id, uid, nextStatus);
            await loadProjects(uid);

            setSuccessMessage(
                nextStatus === "PUBLICADO"
                    ? "Projeto publicado com sucesso."
                    : "Projeto retirado do portefólio e guardado como rascunho."
            );

            return nextStatus;
        } catch (error) {
            console.error("Erro ao alterar publicação:", error);
            setErrorMessage("Não foi possível alterar o estado de publicação.");
        } finally {
            setActionProjectId(null);
        }
    }, [getAuthenticatedUid, clearMessages, loadProjects]);

    // --------------------------------------------------
    // ELIMINAR PROJETO
    // --------------------------------------------------

    const handleDeleteProject = useCallback(async (project) => {
        try {
            const uid = getAuthenticatedUid();

            const confirmation = window.confirm(
                `Tens a certeza de que queres eliminar "${project.title}"? Esta ação é permanente e as respetivas secções também serão eliminadas.`
            );

            if (!confirmation) return;

            setActionProjectId(project.id);
            clearMessages();

            await deleteProject(project.id, uid);
            await loadProjects(uid);

            setSuccessMessage("Projeto eliminado com sucesso.");
        } catch (error) {
            console.error("Erro ao eliminar projeto:", error);
            setErrorMessage("Não foi possível eliminar o projeto.");
        } finally {
            setActionProjectId(null);
        }
    }, [getAuthenticatedUid, clearMessages, loadProjects]);

    // --------------------------------------------------
    // CONSULTAR SECÇÕES
    // --------------------------------------------------

    const loadSections = useCallback(async (projectId) => {
        try {
            const uid = getAuthenticatedUid();

            setLoadingSections(true);
            setErrorMessage("");

            const data = await getCMSProjectSections(projectId, uid);

            setSections(data);

            return data;
        } catch (error) {
            console.error("Erro ao carregar secções:", error);

            setSections([]);
            setErrorMessage("Não foi possível carregar as secções do projeto.");

            throw error;
        } finally {
            setLoadingSections(false);
        }
    }, [getAuthenticatedUid]);

    // --------------------------------------------------
    // CRIAR / ATUALIZAR SECÇÃO
    // --------------------------------------------------

    const handleSaveSection = useCallback(async ({
                                                     sectionId = null,
                                                     projectId,
                                                     sectionData,
                                                     sectionImageFile = null,
                                                 }) => {
        try {
            const uid = getAuthenticatedUid();

            setSaving(true);
            clearMessages();

            const savedSection = await saveProjectSection({
                sectionId,
                projectId,
                firebaseUid: uid,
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
                "Não foi possível guardar a secção. Verifica os dados e as permissões."
            );

            throw error;
        } finally {
            setSaving(false);
        }
    }, [getAuthenticatedUid, clearMessages, loadSections]);

    // --------------------------------------------------
    // ELIMINAR SECÇÃO
    // --------------------------------------------------

    const handleDeleteSection = useCallback(async ({
                                                       sectionId,
                                                       projectId,
                                                   }) => {
        try {
            const uid = getAuthenticatedUid();

            setSaving(true);
            clearMessages();

            await deleteProjectSection({
                sectionId,
                projectId,
                firebaseUid: uid,
            });

            await loadSections(projectId);

            setSuccessMessage("Secção eliminada com sucesso.");
        } catch (error) {
            console.error("Erro ao eliminar secção:", error);

            setErrorMessage("Não foi possível eliminar a secção.");

            throw error;
        } finally {
            setSaving(false);
        }
    }, [getAuthenticatedUid, clearMessages, loadSections]);

    // --------------------------------------------------
    // REORDENAR SECÇÕES
    // --------------------------------------------------

    const handleMoveSection = useCallback(async ({
                                                     sectionId,
                                                     projectId,
                                                     direction,
                                                 }) => {
        try {
            const uid = getAuthenticatedUid();

            setSaving(true);
            clearMessages();

            await moveProjectSection({
                sectionId,
                projectId,
                firebaseUid: uid,
                direction,
            });

            await loadSections(projectId);

            setSuccessMessage("Ordem das secções atualizada.");
        } catch (error) {
            console.error("Erro ao reordenar secções:", error);

            setErrorMessage(
                "Não foi possível alterar a ordem das secções."
            );

            throw error;
        } finally {
            setSaving(false);
        }
    }, [getAuthenticatedUid, clearMessages, loadSections]);

    // --------------------------------------------------
    // VALORES DISPONIBILIZADOS À PÁGINA
    // --------------------------------------------------

    return {
        firebaseUid,

        projects,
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

        loadProjects,
        loadSections,

        handleSaveProject,
        handleTogglePublication,
        handleDeleteProject,
        handleSaveSection,
        handleDeleteSection,
        handleMoveSection,
    };
}
