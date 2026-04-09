import type { Priority, MilestoneStatus } from "./mode.types";

export type ProjectStatus = "active" | "review" | "critical" | "hold" | "done";

// GET /api/projects — 목록 카드형
export interface Project {
  id: number;
  name: string;
  status: ProjectStatus;
  priority: Priority;
  progress: number;
  startDate: string;
  category?: string;
  pm?: string;
  client?: string;
  budgetUsed?: number;
  budgetTotal?: number;
  milestoneCount: number;
  taskStats: { done: number; total: number };
}

// GET /api.projects/{projectId} - 상세
export interface ProjectDetail {
  id: number;
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  progress: number;
  startDate: string;
  dueDate: string;
  pm?: string;
  milestones: {
    id: number;
    name: string;
    status: MilestoneStatus;
    progress: number;
  }[];
  team: { id: number; name: string; role: string }[];
}

// POST /api/projects — Request
export interface ProjectCreateRequest {
  name: string;
  description?: string;
  status: ProjectStatus;
  priority: Priority;
  startDate?: string;
  dueDate?: string;
  category?: string;
  pm?: string;
  client?: string;
  budgetTotal?: number;
}

// POST /api/projects — Response
export interface ProjectCreateResponse {
  id: number;
  name: string;
  defaultMilestoneId: number;
}

// PUT /api/projects/{projectId} — Request (partial update)
export interface ProjectUpdateRequest {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  priority?: Priority;
  progress?: number;
  startDate?: string;
  dueDate?: string;
  category?: string;
  pm?: string;
  client?: string;
  budgetTotal?: number;
}
