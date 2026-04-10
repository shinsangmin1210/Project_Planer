import type { TaskStatus, Priority, ScheduleCategory } from "./mode.types";

export interface Task {
  id: number;
  taskKey: string;
  title: string;
  description?: string;
  milestoneId: number;
  milestoneName?: string;
  status: TaskStatus;
  priority: Priority;
  tag?: string;
  category?: ScheduleCategory;
  assignee: string;
  startDate: string;
  dueDate: string;
  progress: number;
  estimatedHours?: number;
  actualHours?: number;
  subTasks: SubTask[];
}

export interface SubTask {
  id: number;
  title: string;
  isDone: boolean;
}

export interface TaskCreateRequest {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: Priority;
  category?: ScheduleCategory;
  assignee?: string;
  startDate?: string;
  dueDate?: string;
  progress?: number;
  estimatedHours?: number;
  actualHours?: number;
  subTasks?: SubTask[];
}
