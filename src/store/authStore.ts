import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SystemRole } from "@/types/member.types";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: SystemRole;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
}

interface AuthActions {
  login: (user: AuthUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,

      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "nexus_auth_config",
    },
  ),
);
