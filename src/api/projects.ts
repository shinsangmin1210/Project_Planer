import type { Project } from "@/types/projects.types";

const MOCK_PROJECTS: Project[] = [
  {
    id: 1,
    name: "사내 메신저 시스템",
    status: "active",
    priority: "high",
    progress: 72,
    startDate: "2024-10-01",
    pm: "신상민",
    milestoneCount: 3,
    taskStats: { done: 45, total: 62 },
  },
  {
    id: 2,
    name: "클라우드 전환 프로젝트",
    status: "active",
    priority: "medium",
    progress: 45,
    startDate: "2025-01-15",
    pm: "이민정",
    milestoneCount: 4,
    taskStats: { done: 20, total: 44 },
  },
  {
    id: 3,
    name: "ERP 고도화",
    status: "review",
    priority: "high",
    progress: 88,
    startDate: "2024-07-01",
    pm: "박서준",
    milestoneCount: 5,
    taskStats: { done: 70, total: 80 },
  },
  {
    id: 4,
    name: "모바일 앱 리뉴얼",
    status: "hold",
    priority: "low",
    progress: 30,
    startDate: "2025-03-01",
    pm: "김지은",
    milestoneCount: 2,
    taskStats: { done: 12, total: 40 },
  },
];

export async function getProjects(): Promise<Project[]> {
  return MOCK_PROJECTS;
}
