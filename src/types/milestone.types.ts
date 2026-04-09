import type { MilestoneStatus } from "./mode.types";

export interface Milestone {
  id: number;
  projectId: number;
  name: string;
  description?: string;
  status: MilestoneStatus;
  startDate: string;
  dueDate: string;
  progress: number;
  color?: string;
  sortOrder: number;
  isDefault: boolean;
  team: string[];
  taskStats: { done: number; total: number };
  recentTasks: TaskPreview[];
}

export interface MilestoneCreateRequest {
  name: string;
  description?: string;
  startDate?: string;
  dueDate?: string;
  color?: string;
  sortOrder?: number;
}

export interface TaskPreview {
  id: number;
  title: string;
  status: string;
  progress: number;
  dueDate: string;
  assignee: string;
}
