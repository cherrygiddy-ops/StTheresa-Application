import { useQuery } from "@tanstack/react-query";
import SmallChristianCommunityService from "@/services/SmallChristianCommunityService";
import queryKeys from "@/hooks/queryKeys";

const useCommunities = (massCentreId?: string) => {
  return useQuery({
    queryKey: queryKeys.organization.communities(massCentreId),
    queryFn: () => SmallChristianCommunityService.getAll(),
    select: (communities) =>
      massCentreId
        ? communities.filter(
            (community) => community.massCentreId === massCentreId
          )
        : communities,
  });
};

export default useCommunities;
