import type { Member, ProjectMember, ProjectMemberAddRequest, SystemRole, ProjectRole } from "@/types/member.types";

let nextMemberId = 10;

const MOCK_MEMBERS: Member[] = [
  { id: 1, username: "ssm",  name: "신상민", email: "admin@nexus.com",  role: "ADMIN",  isOnline: true,  projectCount: 4 },
  { id: 2, username: "lmj",  name: "이민정", email: "pm@nexus.com",     role: "PM",     isOnline: true,  projectCount: 3 },
  { id: 3, username: "psj",  name: "박서준", email: "psj@nexus.com",    role: "PM",     isOnline: false, projectCount: 2 },
  { id: 4, username: "kje",  name: "김지은", email: "kje@nexus.com",    role: "MEMBER", isOnline: true,  projectCount: 2 },
  { id: 5, username: "lsh",  name: "이수현", email: "lsh@nexus.com",    role: "MEMBER", isOnline: false, projectCount: 1 },
  { id: 6, username: "cwj",  name: "최우진", email: "cwj@nexus.com",    role: "MEMBER", isOnline: false, projectCount: 1 },
];

// 프로젝트별 팀원 목록 (mock)
const MOCK_PROJECT_MEMBERS: Record<number, ProjectMember[]> = {
  1: [
    { id: 2, name: "이민정", role: "PM",        joinedAt: "2024-10-01" },
    { id: 1, name: "신상민", role: "DEVELOPER", joinedAt: "2024-10-01" },
    { id: 4, name: "김지은", role: "QA",        joinedAt: "2024-10-15" },
  ],
  2: [
    { id: 3, name: "박서준", role: "PM",        joinedAt: "2025-01-15" },
    { id: 5, name: "이수현", role: "DEVELOPER", joinedAt: "2025-01-15" },
    { id: 6, name: "최우진", role: "DEVELOPER", joinedAt: "2025-02-01" },
  ],
};

export async function getMembers(): Promise<Member[]> {
  return MOCK_MEMBERS;
}

export async function getProjectMembers(projectId: number): Promise<ProjectMember[]> {
  return MOCK_PROJECT_MEMBERS[projectId] ?? [];
}

export async function inviteMember(data: { name: string; email: string; role: SystemRole }): Promise<Member> {
  const newMember: Member = {
    id: nextMemberId++,
    username: data.email.split("@")[0],
    name: data.name,
    email: data.email,
    role: data.role,
    isOnline: false,
    projectCount: 0,
  };
  MOCK_MEMBERS.push(newMember);
  return newMember;
}

export async function updateMemberRole(memberId: number, role: SystemRole): Promise<void> {
  const member = MOCK_MEMBERS.find((m) => m.id === memberId);
  if (member) member.role = role;
}

export async function deleteMember(memberId: number): Promise<void> {
  const idx = MOCK_MEMBERS.findIndex((m) => m.id === memberId);
  if (idx !== -1) MOCK_MEMBERS.splice(idx, 1);
}

export async function addProjectMember(
  projectId: number,
  data: ProjectMemberAddRequest,
): Promise<void> {
  const member = MOCK_MEMBERS.find((m) => m.id === data.memberId);
  if (!member) return;
  if (!MOCK_PROJECT_MEMBERS[projectId]) MOCK_PROJECT_MEMBERS[projectId] = [];
  MOCK_PROJECT_MEMBERS[projectId].push({
    id: member.id,
    name: member.name,
    role: data.role,
    joinedAt: new Date().toISOString().slice(0, 10),
  });
}

export async function removeProjectMember(projectId: number, memberId: number): Promise<void> {
  if (!MOCK_PROJECT_MEMBERS[projectId]) return;
  const idx = MOCK_PROJECT_MEMBERS[projectId].findIndex((m) => m.id === memberId);
  if (idx !== -1) MOCK_PROJECT_MEMBERS[projectId].splice(idx, 1);
}

export async function updateProjectMemberRole(
  projectId: number,
  memberId: number,
  role: ProjectRole,
): Promise<void> {
  const member = MOCK_PROJECT_MEMBERS[projectId]?.find((m) => m.id === memberId);
  if (member) member.role = role;
}
