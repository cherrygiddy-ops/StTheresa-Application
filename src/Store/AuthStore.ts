import { create } from "zustand";
import { persist } from "zustand/middleware";
import User from "@/entities/UserContext";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  loading: boolean;
  login: (phoneNumber: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      loading: false,

      login: async (phoneNumber, password) => {
        if (!phoneNumber.trim() || !password.trim()) {
          throw new Error("Phone number and password are required.");
        }

        set({
          user: {
            id: 1,
            username: "Parish Administrator",
            email: "admin@sttheresa.org",
            role: "PARISH_ADMIN",
          },
          accessToken: "demo-parish-token",
          loading: false,
        });
      },

      logout: () => set({ user: null, accessToken: null }),
    }),
    {
      name: "st-theresa-demo-auth",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    }
  )
);
