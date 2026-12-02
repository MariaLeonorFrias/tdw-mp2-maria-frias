
import { useEffect, useState } from "react";

import { getPublishedHomepage } from "../services/homepageService";
import { getFeaturedProjects } from "../services/projectsService";
import { getPublishedExperiences } from "../services/experiencesService";
import { getPublishedProfile } from "../services/profileService";
import { getVisibleSocialLinks } from "../services/socialLinksService";

const initialState = {
    homepage: null,
    projects: [],
    experiences: [],
    profile: null,
    socialLinks: [],
    errors: {},
    loading: true
};

export function useHomepageData() {
    const [state, setState] = useState(initialState);

    useEffect(() => {
        let active = true;

        async function loadHomepage() {
            const errors = {};

            const results = await Promise.allSettled([
                getPublishedHomepage(),
                getFeaturedProjects(3),
                getPublishedExperiences(3),
                getPublishedProfile()
            ]);

            const [heroResult, projectsResult, experiencesResult, profileResult] = results;

            const homepage =
                heroResult.status === "fulfilled"
                    ? heroResult.value
                    : null;

            const projects =
                projectsResult.status === "fulfilled"
                    ? projectsResult.value
                    : [];

            const experiences =
                experiencesResult.status === "fulfilled"
                    ? experiencesResult.value
                    : [];

            const profile =
                profileResult.status === "fulfilled"
                    ? profileResult.value
                    : null;

            if (heroResult.status === "rejected") {
                errors.homepage = heroResult.reason;
            }

            if (projectsResult.status === "rejected") {
                errors.projects = projectsResult.reason;
            }

            if (experiencesResult.status === "rejected") {
                errors.experiences = experiencesResult.reason;
            }

            if (profileResult.status === "rejected") {
                errors.profile = profileResult.reason;
            }

            let socialLinks = [];

            if (profile?.id) {
                try {
                    socialLinks = await getVisibleSocialLinks(profile.id);
                } catch (error) {
                    errors.socialLinks = error;
                }
            }

            if (active) {
                setState({
                    homepage,
                    projects,
                    experiences,
                    profile,
                    socialLinks,
                    errors,
                    loading: false
                });
            }
        }

        loadHomepage();

        return () => {
            active = false;
        };
    }, []);

    return state;
}
