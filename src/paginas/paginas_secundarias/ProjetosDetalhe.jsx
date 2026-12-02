
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

// Serviços Supabase
import {
    getProjectBySlug,
    getProjectSections,
    getPublishedProjects
} from "../../supabase/services/projectsService";

// Componentes do detalhe
import ProjectHeader from "../components_Detalhe/ProjectHeader";
import ProjectHero from "../components_Detalhe/ProjectHero";
import ProjectSections from "../components_Detalhe/ProjectSections";
import ProjectTechnologies from "../components_Detalhe/ProjectTechnologies";
import ProjectGithub from "../components_Detalhe/ProjectGithub";

// Componentes gerais
import RelatedProjects from "../componentes_gerais/Related_Projects";

function ProjetosDetalhe() {
    const { slug } = useParams();

    const [project, setProject] = useState(null);
    const [sections, setSections] = useState([]);
    const [relatedProjects, setRelatedProjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let isMounted = true;

        async function loadProject() {
            try {
                setLoading(true);
                setError(null);

                // Consultar o projeto e os restantes projetos publicados
                const [projectData, allProjects] = await Promise.all([
                    getProjectBySlug(slug),
                    getPublishedProjects()
                ]);

                if (!isMounted) return;

                // Verificar se o projeto existe
                if (!projectData) {
                    setProject(null);
                    setSections([]);
                    setRelatedProjects([]);
                    return;
                }

                setProject(projectData);

                // Consultar as secções do projeto
                const projectSections = await getProjectSections(
                    projectData.id
                );

                if (!isMounted) return;

                setSections(projectSections || []);

                // Selecionar projetos relacionados
                const related = allProjects
                    .filter(item => item.id !== projectData.id)
                    .slice(0, 3);

                setRelatedProjects(related);

            } catch (err) {
                console.error("Erro ao carregar o projeto:", err);

                if (isMounted) {
                    setError(
                        "Não foi possível carregar este projeto. Tenta novamente mais tarde."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        if (slug && slug.trim()) {
            loadProject();
        } else {
            setError("O identificador do projeto é inválido.");
            setLoading(false);
        }

        return () => {
            isMounted = false;
        };
    }, [slug, retryCount]);

    // Estado de carregamento
    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <p className="text-gray-500">
                    A carregar projeto...
                </p>
            </div>
        );
    }

    // Estado de erro
    if (error) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-6 text-center">
                <div>
                    <p className="text-red-500">{error}</p>
                    {slug && <button type="button" onClick={() => setRetryCount(count => count + 1)} className="mt-4 text-sm text-[#879EB6] underline">Tentar novamente</button>}
                </div>
            </div>
        );
    }

    // Projeto não encontrado
    if (!project) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center">
                <h1 className="text-3xl font-semibold">
                    Projeto não encontrado
                </h1>

                <p className="mt-3 text-gray-500">
                    O projeto que procuras não existe ou já não está disponível.
                </p>

                <a
                    href="/projetos"
                    className="mt-6 text-[#879EB6] hover:underline"
                >
                    Voltar aos projetos
                </a>
            </div>
        );
    }

    return (
        <div className="w-full">

            {/* Cabeçalho do projeto */}
            <ProjectHeader project={project} />

            {/* Imagem principal */}
            <ProjectHero project={project} />

            {/* Conteúdo dinâmico do CMS */}
            {sections.length > 0 && (
                <ProjectSections sections={sections} />
            )}

            {/* Tecnologias utilizadas */}
            {project.technologies?.length > 0 && (
                <ProjectTechnologies
                    technologies={project.technologies}
                />
            )}

            {/* Informação do GitHub */}
            {project.github_repo_url && (
                <ProjectGithub url={project.github_repo_url} />
            )}

            {/* Outros projetos */}
            {relatedProjects.length > 0 && (
                <RelatedProjects projects={relatedProjects} />
            )}

        </div>
    );
}

export default ProjetosDetalhe;
