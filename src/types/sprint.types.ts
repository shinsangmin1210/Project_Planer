// 참조: API 명세서 §9 스프린트 API

// GET /api/projects/{projectId}/sprints 응답의 status 필드
export type SprintStatus = "active" | "planning" | "completed";

// GET /api/projects/{projectId}/sprints 응답 data[] 항목
export interface Sprint {
  id: number;
  name: string;
  status: SprintStatus;
  startDate: string;
  endDate: string;
  goal?: string;
  taskStats: { done: number; total: number };
}

// POST /api/projects/{projectId}/sprints 요청 바디
export interface SprintCreateRequest {
  name: string;
  startDate: string;
  endDate: string;
  goal?: string;
}

// PUT /api/sprints/{sprintId} 요청 바디
export interface SprintUpdateRequest {
  name?: string;
  startDate?: string;
  endDate?: string;
  goal?: string;
  status?: SprintStatus;
}
