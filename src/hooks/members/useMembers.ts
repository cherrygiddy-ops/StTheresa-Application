import { useQuery } from "@tanstack/react-query";
import MemberService from "@/services/MemberService";
import queryKeys from "@/hooks/queryKeys";

const useMembers = () => {
  return useQuery({
    queryKey: queryKeys.members.all,
    queryFn: () => MemberService.getAll(),
  });
};

export default useMembers;