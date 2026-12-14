import { useQuery } from "@tanstack/react-query";
import MemberFinancialRecordService from "@/services/MemberFinancialRecordService";
import queryKeys from "@/hooks/queryKeys";

const useMemberFinancialRecords = (memberId?: string) => {
  return useQuery({
    queryKey: queryKeys.finance.byMember(memberId ?? ""),
    queryFn: () => MemberFinancialRecordService.getByMember(memberId!),
    enabled: Boolean(memberId),
  });
};

export default useMemberFinancialRecords;