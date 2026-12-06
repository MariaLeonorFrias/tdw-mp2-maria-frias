
import ProjectCard from "./ProjectCard";

function ProjectGrid({
                         projects,
                         styles,
                         onEdit,
                         onManageContent,
                         onTogglePublication,
                         onDelete,
                         actionProjectId,
                     }) {
    return (
        <div className={styles.projectGrid}>
            {projects.map((project) => (
                <ProjectCard
                    key={project.id}
                    project={project}
                    styles={styles}
                    onEdit={onEdit}
                    onManageContent={onManageContent}
                    onTogglePublication={onTogglePublication}
                    onDelete={onDelete}
                    isBusy={actionProjectId === project.id}
                />
            ))}
        </div>
    );
}

export default ProjectGrid;
