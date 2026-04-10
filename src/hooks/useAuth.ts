import { useAuthStore } from "@/store/authStore";
import { login as loginApi, logout as logoutApi } from "@/api/auth";
import type { LoginRequest } from "@/api/auth";

export function useAuth() {
  const { user, isAuthenticated, login, logout } = useAuthStore();

  async function handleLogin(data: LoginRequest) {
    const res = await loginApi(data);
    login(res.user);
  }

  async function handleLogout() {
    await logoutApi();
    logout();
  }

  return {
    user,
    isAuthenticated,
    login: handleLogin,
    logout: handleLogout,
  };
}
