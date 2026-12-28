import { useQuery } from "@tanstack/react-query";
import MassCentreService from "@/services/MassCentreService";
import queryKeys from "@/hooks/queryKeys";

const useMassCentres = () => {
  return useQuery({
    queryKey: queryKeys.organization.massCentres,
    queryFn: () => MassCentreService.getAll(),
  });
};

export default useMassCentres;
