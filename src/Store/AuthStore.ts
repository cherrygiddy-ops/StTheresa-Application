import { create } from "zustand";
import { persist } from "zustand/middleware";
import User from "@/entities/UserContext";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  setAuth: (user: User, accessToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      loading: false,

      setAuth: (user, accessToken) =>
        set({
          user,
          accessToken,
          loading: false,
        }),

      logout: () =>
        set({
          user: null,
          accessToken: null,
          loading: false,
        }),
    }),
    {
      name: "st-theresa-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    }
  )
);