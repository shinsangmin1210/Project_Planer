import type { AuthUser } from "@/store/authStore";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
  accessToken: string;
}

// 목업 계정 — Phase 3에서 실제 API로 교체
const MOCK_ACCOUNTS: (AuthUser & { password: string })[] = [
  { id: 1, name: "신상민", email: "admin@nexus.com",  password: "admin1234",  role: "ADMIN" },
  { id: 2, name: "이민정", email: "pm@nexus.com",     password: "pm1234",     role: "PM" },
  { id: 3, name: "박서준", email: "member@nexus.com", password: "member1234", role: "MEMBER" },
];

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const account = MOCK_ACCOUNTS.find(
    (a) => a.email === data.email && a.password === data.password,
  );
  if (!account) throw new Error("이메일 또는 비밀번호가 올바르지 않습니다.");

  const { password: _, ...user } = account;
  return { user, accessToken: `mock_token_${user.id}` };
}

export async function logout(): Promise<void> {
  // Phase 3: DELETE /api/auth/logout
}
