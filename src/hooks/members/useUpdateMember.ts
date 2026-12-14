import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { AxiosError } from "axios";

import type { MemberRequest } from "@/entities/MemberRequest";
import type { MemberResponse } from "@/entities/MemberResponse";
import MemberService from "@/services/MemberService";
import queryKeys from "@/hooks/queryKeys";

interface UpdateMemberPayload {
  id: string;
  data: MemberRequest;
}

const useUpdateMember = () => {
  const queryClient = useQueryClient();

  return useMutation<MemberResponse, AxiosError, UpdateMemberPayload>({
    mutationFn: ({ id, data }) => MemberService.update(id, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.members.all,
      });

      toast.success("Member updated successfully.");
    },

    onError: () => {
      toast.error("Unable to update member. Please try again.");
    },
  });
};

export default useUpdateMember;