export interface ProjectStatusItem {
  id: number;
  name: string;
  status: string;
  progress: number;
  taskDone: number;
  taskTotal: number;
  dueDate?: string;
}

export interface DistributionItem {
  key: string;
  label: string;
  count: number;
  color: string;
}

export interface PortfolioReport {
  projectStatusList: ProjectStatusItem[];
  taskStatusDistribution: DistributionItem[];
  overallProgress: number;
  totalTasks: number;
}

export interface MilestoneStat {
  milestoneId: number;
  name: string;
  status: string;
  color: string;
  taskDone: number;
  taskTotal: number;
  progress: number;
}

export interface SingleProjectReport {
  projectId: number;
  projectName: string;
  milestoneStats: MilestoneStat[];
  categoryDistribution: DistributionItem[];
  priorityDistribution: DistributionItem[];
  overallScheduleProgress: number;
  totalSchedules: number;
}

const MOCK_PORTFOLIO_REPORT: PortfolioReport = {
  overallProgress: 59,
  totalTasks: 226,
  projectStatusList: [
    { id: 1, name: "사내 메신저 시스템", status: "active", progress: 72, taskDone: 45, taskTotal: 62, dueDate: "2025-04-30" },
    { id: 2, name: "클라우드 전환 프로젝트", status: "active", progress: 45, taskDone: 20, taskTotal: 44, dueDate: "2025-07-31" },
    { id: 3, name: "ERP 고도화", status: "review", progress: 88, taskDone: 70, taskTotal: 80, dueDate: "2025-03-31" },
    { id: 4, name: "모바일 앱 리뉴얼", status: "hold", progress: 30, taskDone: 12, taskTotal: 40 },
  ],
  taskStatusDistribution: [
    { key: "done",        label: "완료",   count: 147, color: "#22c55e" },
    { key: "in_progress", label: "진행중", count:  38, color: "#3b82f6" },
    { key: "review",      label: "검토",   count:  12, color: "#f59e0b" },
    { key: "todo",        label: "할 일",  count:  24, color: "#9ca3af" },
    { key: "hold",        label: "보류",   count:   5, color: "#f97316" },
  ],
};

const MOCK_SINGLE_REPORTS: Record<number, SingleProjectReport> = {
  1: {
    projectId: 1,
    projectName: "사내 메신저 시스템",
    overallScheduleProgress: 72,
    totalSchedules: 36,
    milestoneStats: [
      { milestoneId: 1, name: "설계 완료", status: "DONE",     color: "#22c55e", taskDone: 15, taskTotal: 15, progress: 100 },
      { milestoneId: 2, name: "개발 완료", status: "ACTIVE",   color: "#3b82f6", taskDone: 26, taskTotal: 36, progress: 72  },
      { milestoneId: 3, name: "QA 완료",   status: "UPCOMING", color: "#a855f7", taskDone:  0, taskTotal: 11, progress: 0   },
    ],
    categoryDistribution: [
      { key: "dev",    label: "개발",   count: 18, color: "#3b82f6" },
      { key: "plan",   label: "기획",   count:  5, color: "#8b5cf6" },
      { key: "qa",     label: "QA",     count:  6, color: "#f59e0b" },
      { key: "design", label: "디자인", count:  4, color: "#ec4899" },
      { key: "infra",  label: "인프라", count:  2, color: "#14b8a6" },
      { key: "doc",    label: "문서",   count:  1, color: "#6b7280" },
    ],
    priorityDistribution: [
      { key: "critical", label: "긴급", count:  2, color: "#ef4444" },
      { key: "high",     label: "높음", count: 12, color: "#f97316" },
      { key: "medium",   label: "중간", count: 18, color: "#f59e0b" },
      { key: "low",      label: "낮음", count:  4, color: "#3b82f6" },
    ],
  },
  2: {
    projectId: 2,
    projectName: "클라우드 전환 프로젝트",
    overallScheduleProgress: 45,
    totalSchedules: 22,
    milestoneStats: [
      { milestoneId: 4, name: "인프라 설계",   status: "DONE",   color: "#22c55e", taskDone: 10, taskTotal: 10, progress: 100 },
      { milestoneId: 5, name: "마이그레이션", status: "ACTIVE", color: "#3b82f6", taskDone: 10, taskTotal: 22, progress: 45  },
    ],
    categoryDistribution: [
      { key: "infra", label: "인프라", count: 12, color: "#14b8a6" },
      { key: "dev",   label: "개발",   count:  6, color: "#3b82f6" },
      { key: "doc",   label: "문서",   count:  2, color: "#6b7280" },
      { key: "qa",    label: "QA",     count:  2, color: "#f59e0b" },
    ],
    priorityDistribution: [
      { key: "critical", label: "긴급", count:  3, color: "#ef4444" },
      { key: "high",     label: "높음", count:  8, color: "#f97316" },
      { key: "medium",   label: "중간", count:  9, color: "#f59e0b" },
      { key: "low",      label: "낮음", count:  2, color: "#3b82f6" },
    ],
  },
};

export async function getPortfolioReport(): Promise<PortfolioReport> {
  return MOCK_PORTFOLIO_REPORT;
}

export async function getSingleProjectReport(
  projectId: number,
): Promise<SingleProjectReport> {
  return MOCK_SINGLE_REPORTS[projectId] ?? MOCK_SINGLE_REPORTS[1];
}
