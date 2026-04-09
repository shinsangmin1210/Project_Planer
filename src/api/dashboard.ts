export interface PortfolioSummary {
  kpi: {
    totalProjects: number;
    completedTasks: number;
    delayedIssues: number;
    teamMembers: number;
  };
  activeProjects: { id: number; name: string; progress: number; status: string; dueDate?: string }[];
  sprintStatus: { id: number; name: string; progress: number; endDate: string } | null;
  onlineMembers: { id: number; name: string; avatarUrl?: string }[];
  recentActivities: { type: string; message: string; at: string }[];
}

export interface ProjectSummary {
  projectId: number;
  projectName: string;
  progress: number;
  dueDate: string;
  pm: string;
  kpi: {
    totalMilestones: number;
    completedThisWeek: number;
    nearDeadline: number;
    myTasks: number;
  };
  milestoneProgress: { id: number; name: string; status: string; progress: number }[];
  thisWeekTasks: { id: number; title: string; dueDate: string; assignee: string }[];
  recentActivities: { type: string; message: string; at: string }[];
}

export async function getPortfolioSummary(): Promise<PortfolioSummary> {
  return {
    kpi: { totalProjects: 4, completedTasks: 145, delayedIssues: 3, teamMembers: 12 },
    activeProjects: [
      { id: 1, name: "사내 메신저 시스템", progress: 72, status: "active", dueDate: "2025-04-30" },
      { id: 2, name: "클라우드 전환 프로젝트", progress: 45, status: "active" },
      { id: 3, name: "ERP 고도화", progress: 88, status: "review", dueDate: "2025-03-31" },
    ],
    sprintStatus: { id: 16, name: "Sprint 16", progress: 60, endDate: "2025-03-21" },
    onlineMembers: [
      { id: 1, name: "신상민" },
      { id: 2, name: "이민정" },
      { id: 3, name: "박서준" },
    ],
    recentActivities: [
      { type: "TASK_DONE", message: "이민정님이 '암호화 구현'을 완료했습니다.", at: "2025-03-14T09:00:00" },
      { type: "ISSUE_OPEN", message: "박서준님이 새 이슈를 등록했습니다.", at: "2025-03-13T15:30:00" },
      { type: "MILESTONE_UPDATE", message: "ERP 고도화 MS4 진행률이 업데이트됐습니다.", at: "2025-03-13T11:00:00" },
    ],
  };
}

export async function getProjectSummary(projectId: number): Promise<ProjectSummary> {
  const summaries: Record<number, ProjectSummary> = {
    1: {
      projectId: 1,
      projectName: "사내 메신저 시스템",
      progress: 72,
      dueDate: "2025-04-30",
      pm: "신상민",
      kpi: { totalMilestones: 3, completedThisWeek: 3, nearDeadline: 2, myTasks: 5 },
      milestoneProgress: [
        { id: 1, name: "설계 완료", status: "DONE", progress: 100 },
        { id: 2, name: "개발 완료", status: "ACTIVE", progress: 72 },
        { id: 3, name: "QA 완료", status: "UPCOMING", progress: 0 },
      ],
      thisWeekTasks: [
        { id: 10, title: "채팅 암호화 구현", dueDate: "2025-03-28", assignee: "이민정" },
        { id: 12, title: "파일 첨부 기능", dueDate: "2025-04-10", assignee: "김지은" },
      ],
      recentActivities: [
        { type: "TASK_DONE", message: "박서준님이 '읽음 확인 기능'을 완료했습니다.", at: "2025-03-14T09:00:00" },
      ],
    },
    2: {
      projectId: 2,
      projectName: "클라우드 전환 프로젝트",
      progress: 45,
      dueDate: "2025-07-31",
      pm: "이민정",
      kpi: { totalMilestones: 2, completedThisWeek: 1, nearDeadline: 1, myTasks: 3 },
      milestoneProgress: [
        { id: 4, name: "인프라 설계", status: "DONE", progress: 100 },
        { id: 5, name: "마이그레이션", status: "ACTIVE", progress: 45 },
      ],
      thisWeekTasks: [],
      recentActivities: [],
    },
  };
  return summaries[projectId] ?? summaries[1];
}
