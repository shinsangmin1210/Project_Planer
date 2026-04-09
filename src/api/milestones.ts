import type { Milestone, MilestoneCreateRequest } from "@/types/milestone.types";

const MOCK_MILESTONES: Record<number, Milestone[]> = {
  1: [
    {
      id: 1, projectId: 1, name: "설계 완료", status: "DONE",
      startDate: "2024-10-01", dueDate: "2025-01-15", progress: 100,
      sortOrder: 1, isDefault: false, color: "#22c55e",
      team: ["신상민", "이민정"],
      taskStats: { done: 15, total: 15 },
      recentTasks: [],
    },
    {
      id: 2, projectId: 1, name: "개발 완료", status: "ACTIVE",
      startDate: "2025-01-16", dueDate: "2025-04-15", progress: 72,
      sortOrder: 2, isDefault: false, color: "#3b82f6",
      team: ["이민정", "박서준"],
      taskStats: { done: 26, total: 36 },
      recentTasks: [
        { id: 10, title: "채팅 암호화 구현", status: "in_progress", progress: 60, dueDate: "2025-03-28", assignee: "이민정" },
        { id: 11, title: "읽음 확인 기능", status: "done", progress: 100, dueDate: "2025-03-14", assignee: "박서준" },
        { id: 12, title: "파일 첨부 기능", status: "todo", progress: 0, dueDate: "2025-04-10", assignee: "김지은" },
      ],
    },
    {
      id: 3, projectId: 1, name: "QA 완료", status: "UPCOMING",
      startDate: "2025-04-16", dueDate: "2025-04-30", progress: 0,
      sortOrder: 3, isDefault: false, color: "#a855f7",
      team: ["신상민"],
      taskStats: { done: 0, total: 11 },
      recentTasks: [],
    },
  ],
  2: [
    {
      id: 4, projectId: 2, name: "인프라 설계", status: "DONE",
      startDate: "2025-01-15", dueDate: "2025-02-28", progress: 100,
      sortOrder: 1, isDefault: false, color: "#22c55e",
      team: ["이민정"],
      taskStats: { done: 10, total: 10 },
      recentTasks: [],
    },
    {
      id: 5, projectId: 2, name: "마이그레이션", status: "ACTIVE",
      startDate: "2025-03-01", dueDate: "2025-05-31", progress: 45,
      sortOrder: 2, isDefault: false, color: "#3b82f6",
      team: ["이민정", "박서준"],
      taskStats: { done: 10, total: 22 },
      recentTasks: [],
    },
  ],
};

let nextId = 100;

export async function getMilestones(projectId: number): Promise<Milestone[]> {
  return MOCK_MILESTONES[projectId] ?? [];
}

export async function createMilestone(
  projectId: number,
  data: MilestoneCreateRequest
): Promise<{ id: number }> {
  const id = nextId++;
  const newMs: Milestone = {
    id, projectId, name: data.name,
    description: data.description,
    status: "UPCOMING", progress: 0,
    startDate: data.startDate ?? "", dueDate: data.dueDate ?? "",
    color: data.color ?? "#3b82f6",
    sortOrder: data.sortOrder ?? 99,
    isDefault: false, team: [], taskStats: { done: 0, total: 0 }, recentTasks: [],
  };
  if (!MOCK_MILESTONES[projectId]) MOCK_MILESTONES[projectId] = [];
  MOCK_MILESTONES[projectId].push(newMs);
  return { id };
}

export async function updateMilestone(
  milestoneId: number,
  data: Partial<MilestoneCreateRequest>
): Promise<{ id: number; updatedAt: string }> {
  for (const list of Object.values(MOCK_MILESTONES)) {
    const ms = list.find((m) => m.id === milestoneId);
    if (ms) Object.assign(ms, data);
  }
  return { id: milestoneId, updatedAt: new Date().toISOString() };
}

export async function deleteMilestone(milestoneId: number): Promise<void> {
  for (const [pid, list] of Object.entries(MOCK_MILESTONES)) {
    const idx = list.findIndex((m) => m.id === milestoneId);
    if (idx !== -1) { MOCK_MILESTONES[Number(pid)].splice(idx, 1); return; }
  }
}
