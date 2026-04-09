import type { Priority } from "./mode.types";

export type IssueType = "bug" | "feature" | "improvement" | "question";
export type IssueStatus = "open" | "in_progress" | "resolved" | "closed";
export type IssueActionType = "comment" | "status_change" | "reassign";

export interface Issue {
  id: number;
  projectId: number;
  taskId?: number;
  taskTitle?: string;
  title: string;
  description?: string;
  type: IssueType;
  status: IssueStatus;
  priority: Priority;
  reporter?: string;
  assignee?: string;
  dueDate?: string;
  resolvedAt?: string;
  commentCount: number;
  createdAt: string;
}

export interface IssueDetail extends Issue {
  comments: IssueComment[];
}

export interface IssueComment {
  id: number;
  author: string;
  content: string;
  actionType: IssueActionType;
  createdAt: string;
}

export interface IssueCreateRequest {
  taskId?: number;
  title: string;
  description?: string;
  type: IssueType;
  priority: Priority;
  reporter?: string;
  assignee?: string;
  dueDate?: string;
}

export interface IssueCommentCreateRequest {
  author: string;
  content: string;
  actionType: IssueActionType;
}
