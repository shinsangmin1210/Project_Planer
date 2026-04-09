// 시스템 역할 — members.role
export type SystemRole = "ADMIN" | "PM" | "MEMBER";

// 프로젝트 내 역할 — project_members.role
export type ProjectRole = "PM" | "DEVELOPER" | "QA" | "DESIGNER";

// GET /api/members — 전체 팀원 목록 항목
export interface Member {
  id: number;
  username: string;
  name: string;
  email?: string;
  role: SystemRole;
  avatarUrl?: string;
  isOnline: boolean;
  projectCount?: number;
}

// GET /api/projects/{projectId}/members — 프로젝트 팀원 항목
export interface ProjectMember {
  id: number;
  name: string;
  avatarUrl?: string;
  role: ProjectRole;
  joinedAt: string;
}

// POST /api/projects/{projectId}/members — Request
export interface ProjectMemberAddRequest {
  memberId: number;
  role: ProjectRole;
}
