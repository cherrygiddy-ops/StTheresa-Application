import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import axios, { type AxiosError } from "axios";

import type { MemberFinancialRecordRequest } from "@/entities/MemberFinancialRecordRequest";
import type { MemberFinancialRecordResponse } from "@/entities/MemberFinancialRecordResponse";
import MemberFinancialRecordService from "@/services/MemberFinancialRecordService";
import queryKeys from "@/hooks/queryKeys";

const useCreateFinancialRecord = () => {
  const queryClient = useQueryClient();

  return useMutation<
    MemberFinancialRecordResponse,
    AxiosError,
    MemberFinancialRecordRequest
  >({
    mutationFn: (payload) => MemberFinancialRecordService.create(payload),

    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.finance.all,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.finance.byMember(data.memberId),
        }),
      ]);

      toast.success("Contribution recorded successfully.");
    },

    onError: (error) => {
      const responseData = error.response?.data;
      let message = "Please check the details and try again.";

      if (typeof responseData === "string" && responseData.trim()) {
        message = responseData;
      } else if (axios.isAxiosError(error) && responseData && typeof responseData === "object") {
        const data = responseData as {
          message?: string;
          error?: string;
          details?: string;
        };

        message = data.message || data.details || data.error || message;
      }

      toast.error("Contribution recording failed", {
        description: message,
        duration: 5000,
      });
    },
  });
};

export default useCreateFinancialRecord;
