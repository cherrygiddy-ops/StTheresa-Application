import { useQuery } from "@tanstack/react-query";
import SmallChristianCommunityService from "@/services/SmallChristianCommunityService";
import queryKeys from "@/hooks/queryKeys";

const useCommunities = (subParishId?: string) => {
  return useQuery({
    queryKey: queryKeys.organization.communities(subParishId),
    queryFn: () => SmallChristianCommunityService.getAll(),
    enabled: Boolean(subParishId),
    select: (communities) =>
      communities.filter(
        (community) => community.subParishId === subParishId
      ),
  });
};

export default useCommunities;
