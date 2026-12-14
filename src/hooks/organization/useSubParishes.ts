import { useQuery } from "@tanstack/react-query";
import SubParishService from "@/services/SubParishService";
import queryKeys from "@/hooks/queryKeys";

const useSubParishes = () => {
  return useQuery({
    queryKey: queryKeys.organization.subParishes,
    queryFn: () => SubParishService.getAll(),
  });
};

export default useSubParishes;