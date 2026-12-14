import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { AxiosError } from "axios";

import type { MemberRequest } from "@/entities/MemberRequest";
import type { MemberResponse } from "@/entities/MemberResponse";
import MemberService from "@/services/MemberService";
import queryKeys from "@/hooks/queryKeys";

const useCreateMember = () => {
  const queryClient = useQueryClient();

  return useMutation<MemberResponse, AxiosError, MemberRequest>({
    mutationFn: (payload) => MemberService.create(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.members.all,
      });

      toast.success("Member registered successfully.");
    },

    onError: (error) => {
      const responseData = error.response?.data;

      let message = "Unable to register member. Please try again.";

      if (typeof responseData === "string" && responseData.trim()) {
        message = responseData;
      } else if (responseData && typeof responseData === "object") {
        const data = responseData as {
          message?: string;
          error?: string;
          details?: string;
        };

        message = data.message || data.details || data.error || message;
      }

      if (
        message.toLowerCase().includes("national") &&
        (message.toLowerCase().includes("exist") ||
          message.toLowerCase().includes("duplicate"))
      ) {
        message = "This National ID is already registered.";
      }

      toast.error("Member registration failed", {
        description: message,
        duration: 5000,
      });
    },
  });
};

export default useCreateMember;