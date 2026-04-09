import type { Sprint, SprintCreateRequest, SprintUpdateRequest } from "@/types/sprint.types";

let nextId = 100;

const MOCK_SPRINTS: Record<number, Sprint[]> = {
  1: [
    {
      id: 14, name: "Sprint 14", status: "completed",
      startDate: "2025-01-13", endDate: "2025-01-24",
      goal: "설계 문서 완료 및 DB 스키마 확정",
      taskStats: { done: 9, total: 9 },
    },
    {
      id: 15, name: "Sprint 15", status: "completed",
      startDate: "2025-01-27", endDate: "2025-02-07",
      goal: "인증 모듈 구현 완료",
      taskStats: { done: 8, total: 8 },
    },
    {
      id: 16, name: "Sprint 16", status: "active",
      startDate: "2025-03-10", endDate: "2025-03-21",
      goal: "채팅 암호화 기능 완료",
      taskStats: { done: 4, total: 8 },
    },
    {
      id: 17, name: "Sprint 17", status: "planning",
      startDate: "2025-03-24", endDate: "2025-04-04",
      goal: "파일 첨부·알림 기능 완료",
      taskStats: { done: 0, total: 7 },
    },
  ],
  2: [
    {
      id: 7, name: "Sprint 7", status: "completed",
      startDate: "2025-01-15", endDate: "2025-02-28",
      goal: "인프라 설계 및 구성 완료",
      taskStats: { done: 10, total: 10 },
    },
    {
      id: 8, name: "Sprint 8", status: "active",
      startDate: "2025-03-01", endDate: "2025-04-15",
      goal: "데이터 마이그레이션 스크립트 검증",
      taskStats: { done: 6, total: 14 },
    },
    {
      id: 9, name: "Sprint 9", status: "planning",
      startDate: "2025-04-16", endDate: "2025-05-31",
      goal: "스테이징 환경 검증 및 운영 배포",
      taskStats: { done: 0, total: 8 },
    },
  ],
  3: [
    {
      id: 20, name: "Sprint 20", status: "active",
      startDate: "2025-02-01", endDate: "2025-03-31",
      goal: "ERP 모듈 고도화 마무리",
      taskStats: { done: 14, total: 16 },
    },
  ],
  4: [
    {
      id: 1, name: "Sprint 1", status: "planning",
      startDate: "2025-04-01", endDate: "2025-04-30",
      goal: "앱 기본 구조 및 디자인 시스템",
      taskStats: { done: 0, total: 10 },
    },
  ],
};

export async function getSprintsByProject(projectId: number): Promise<Sprint[]> {
  return MOCK_SPRINTS[projectId] ?? [];
}

export async function getAllSprints(): Promise<(Sprint & { projectId: number })[]> {
  return Object.entries(MOCK_SPRINTS).flatMap(([pid, sprints]) =>
    sprints.map((s) => ({ ...s, projectId: Number(pid) })),
  );
}

export async function createSprint(
  projectId: number,
  data: SprintCreateRequest,
): Promise<{ id: number }> {
  const id = nextId++;
  const sprint: Sprint = {
    id,
    name: data.name,
    status: "planning",
    startDate: data.startDate,
    endDate: data.endDate,
    goal: data.goal,
    taskStats: { done: 0, total: 0 },
  };
  if (!MOCK_SPRINTS[projectId]) MOCK_SPRINTS[projectId] = [];
  MOCK_SPRINTS[projectId].push(sprint);
  return { id };
}

export async function updateSprint(
  sprintId: number,
  data: SprintUpdateRequest,
): Promise<{ id: number; updatedAt: string }> {
  for (const list of Object.values(MOCK_SPRINTS)) {
    const s = list.find((sp) => sp.id === sprintId);
    if (s) { Object.assign(s, data); break; }
  }
  return { id: sprintId, updatedAt: new Date().toISOString() };
}

export async function deleteSprint(sprintId: number): Promise<void> {
  for (const [pid, list] of Object.entries(MOCK_SPRINTS)) {
    const idx = list.findIndex((s) => s.id === sprintId);
    if (idx !== -1) { MOCK_SPRINTS[Number(pid)].splice(idx, 1); return; }
  }
}
