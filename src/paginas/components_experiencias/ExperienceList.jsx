import ExperienceCard from "./ExperienciasCard";

export default function ExperienceList({
  experiences = [],
  styles,
  actionExperienceId,
  onEditExperience,
  onTogglePublication,
  onDeleteExperience,
  getImageUrl,
  disabled = false,
}) {
  if (experiences.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
        <h3 className="text-sm font-semibold text-gray-900">Ainda não existem experiências</h3>

        <p className="mt-1 text-sm text-gray-500">
          Quando adicionares experiências, estas serão apresentadas aqui.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.projectGrid}>
      {experiences.map((experience) => (
        <ExperienceCard
          key={experience.id}
          experience={experience}
          styles={styles}
          isProcessing={actionExperienceId === experience.id}
          onEdit={() => onEditExperience(experience)}
          onTogglePublication={() => onTogglePublication(experience)}
          onDelete={() => onDeleteExperience(experience)}
          imageUrl={getImageUrl(experience)}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
