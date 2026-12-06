
import { useQuery } from "@tanstack/react-query";

import { getProfile } from "../services/profileService";
import { getVisibleSocialLinks } from "../services/socialLinksService";

export function useSobreData() {
    const profileQuery = useQuery({
        queryKey: ["profile", "about"],
        queryFn: getProfile,
    });

    const profileId = profileQuery.data?.id;

    const socialLinksQuery = useQuery({
        queryKey: ["social-links", "visible", profileId],
        queryFn: () => getVisibleSocialLinks(profileId),
        enabled: !!profileId,
    });

    const errors = {
        ...(profileQuery.error && { profile: profileQuery.error }),
        ...(socialLinksQuery.error && { socialLinks: socialLinksQuery.error }),
    };

    const loading =
        profileQuery.isLoading ||
        (!!profileId && socialLinksQuery.isLoading);

    return {
        profile: profileQuery.data ?? null,
        socialLinks: socialLinksQuery.data ?? [],
        errors,
        loading,
    };
}
