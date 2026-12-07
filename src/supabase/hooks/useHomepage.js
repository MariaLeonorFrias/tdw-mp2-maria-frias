import { useQuery } from "@tanstack/react-query";

import { getPublishedHomepage } from "../services/homepageService";
import { getFeaturedProjects } from "../services/projectsService";
import { getPublishedExperiences } from "../services/experiencesService";
import { getPublishedProfile } from "../services/profileService";
import { getVisibleSocialLinks } from "../services/socialLinksService";

export function useHomepageData() {
  // Homepage
  const homepageQuery = useQuery({
    queryKey: ["homepage", "published"],
    queryFn: getPublishedHomepage,
  });

  // Projetos em destaque
  const projectsQuery = useQuery({
    queryKey: ["projects", "featured", 4],
    queryFn: () => getFeaturedProjects(4),
  });

  // Experiências publicadas
  const experiencesQuery = useQuery({
    queryKey: ["experiences", "published", 3],
    queryFn: () => getPublishedExperiences(3),
  });

  // Perfil público
  const profileQuery = useQuery({
    queryKey: ["profile", "published"],
    queryFn: getPublishedProfile,
  });

  // Redes sociais visíveis
  const profileId = profileQuery.data?.id;

  const socialLinksQuery = useQuery({
    queryKey: ["social-links", "visible", profileId],
    queryFn: () => getVisibleSocialLinks(profileId),
    enabled: !!profileId,
  });

  // Erros individuais
  const errors = {
    ...(homepageQuery.error && {
      homepage: homepageQuery.error,
    }),
    ...(projectsQuery.error && {
      projects: projectsQuery.error,
    }),
    ...(experiencesQuery.error && {
      experiences: experiencesQuery.error,
    }),
    ...(profileQuery.error && {
      profile: profileQuery.error,
    }),
    ...(socialLinksQuery.error && {
      socialLinks: socialLinksQuery.error,
    }),
  };

  // Estados de carregamento individuais
  const homepageLoading = homepageQuery.isLoading;
  const projectsLoading = projectsQuery.isLoading;
  const experiencesLoading = experiencesQuery.isLoading;
  const profileLoading = profileQuery.isLoading;
  const socialLinksLoading = socialLinksQuery.isLoading;

  return {
    homepage: homepageQuery.data ?? null,
    projects: projectsQuery.data ?? [],
    experiences: experiencesQuery.data ?? [],
    profile: profileQuery.data ?? null,
    socialLinks: socialLinksQuery.data ?? [],

    errors,

    homepageLoading,
    projectsLoading,
    experiencesLoading,
    profileLoading,
    socialLinksLoading,
  };
}
