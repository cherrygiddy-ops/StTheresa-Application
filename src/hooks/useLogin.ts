import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { AxiosError } from "axios";

import type User from "@/entities/UserContext";
import type { LoginPayload } from "@/entities/LoginPayload";
import type LoginResponse from "@/entities/LoginResponse";
import LoginService from "@/services/LoginService";
import { axiosInstance } from "@/services/ApiClient";
import { useAuthStore } from "@/Store/AuthStore";

interface LoginResult {
  token: string;
  user: User;
}

const useLogin = () => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  return useMutation<LoginResult, AxiosError, LoginPayload>({
    mutationFn: async (payload) => {
      const response: LoginResponse = await LoginService.login(payload);

      const userResponse = await axiosInstance.get<User>(
        "/auth/currentUser",
        {
          headers: {
            Authorization: `Bearer ${response.token}`,
          },
        }
      );

      return {
        token: response.token,
        user: userResponse.data,
      };
    },

    onSuccess: (data) => {
      setAuth(data.user, data.token);

      toast.success("Login successful.", {
        description: `Welcome, ${data.user.username}.`,
      });

      navigate("/dashboard", { replace: true });
    },

    onError: (error) => {
      const responseData = error.response?.data;

      const message =
        typeof responseData === "string"
          ? responseData
          : (responseData as { message?: string } | undefined)?.message ||
            "Invalid username or password. Please try again.";

      toast.error("Login failed", {
        description: message,
        duration: 4000,
      });
    },
  });
};

export default useLogin;