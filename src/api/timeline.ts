import type { TaskStatus, MilestoneStatus } from "@/types/mode.types";

export interface TimelineTask {
  id: number;
  taskKey: string;
  title: string;
  startDate: string;
  dueDate: string;
  progress: number;
  status: TaskStatus;
  assignee: string;
}

export interface TimelineMilestone {
  id: number;
  name: string;
  startDate: string;
  dueDate: string;
  progress: number;
  status: MilestoneStatus;
  color: string;
  tasks: TimelineTask[];
}

export interface TimelineProject {
  id: number;
  name: string;
  startDate: string;
  dueDate: string;
  progress: number;
  status: string;
  color: string;
}

const MOCK_PROJECT_TIMELINE: Record<number, TimelineMilestone[]> = {
  1: [
    {
      id: 1, name: "설계 완료", status: "DONE", color: "#22c55e",
      startDate: "2024-10-01", dueDate: "2025-01-15", progress: 100,
      tasks: [
        { id: 13, taskKey: "S-013", title: "UI 디자인 시스템 정의",
          startDate: "2024-10-01", dueDate: "2024-11-15", progress: 100,
          status: "done", assignee: "신상민" },
        { id: 15, taskKey: "S-015", title: "API 명세 문서화",
          startDate: "2024-10-15", dueDate: "2024-11-30", progress: 100,
          status: "done", assignee: "박서준" },
        { id: 16, taskKey: "S-016", title: "DB 스키마 설계",
          startDate: "2024-11-01", dueDate: "2025-01-15", progress: 100,
          status: "done", assignee: "이민정" },
      ],
    },
    {
      id: 2, name: "개발 완료", status: "ACTIVE", color: "#3b82f6",
      startDate: "2025-01-16", dueDate: "2025-04-15", progress: 72,
      tasks: [
        { id: 10, taskKey: "S-010", title: "채팅 암호화 구현",
          startDate: "2025-03-01", dueDate: "2025-03-28", progress: 60,
          status: "in_progress", assignee: "이민정" },
        { id: 11, taskKey: "S-011", title: "읽음 확인 기능",
          startDate: "2025-03-01", dueDate: "2025-03-14", progress: 100,
          status: "done", assignee: "박서준" },
        { id: 12, taskKey: "S-012", title: "파일 첨부 기능",
          startDate: "2025-03-20", dueDate: "2025-04-10", progress: 0,
          status: "todo", assignee: "김지은" },
      ],
    },
    {
      id: 3, name: "QA 완료", status: "UPCOMING", color: "#a855f7",
      startDate: "2025-04-16", dueDate: "2025-04-30", progress: 0,
      tasks: [
        { id: 14, taskKey: "S-014", title: "QA 테스트 케이스 작성",
          startDate: "2025-04-16", dueDate: "2025-04-20", progress: 0,
          status: "todo", assignee: "이민정" },
      ],
    },
  ],
  2: [
    {
      id: 4, name: "인프라 설계", status: "DONE", color: "#22c55e",
      startDate: "2025-01-15", dueDate: "2025-02-28", progress: 100,
      tasks: [
        { id: 20, taskKey: "S-020", title: "서버 아키텍처 설계",
          startDate: "2025-01-15", dueDate: "2025-02-10", progress: 100,
          status: "done", assignee: "이민정" },
        { id: 21, taskKey: "S-021", title: "네트워크 구성도",
          startDate: "2025-02-01", dueDate: "2025-02-28", progress: 100,
          status: "done", assignee: "박서준" },
      ],
    },
    {
      id: 5, name: "마이그레이션", status: "ACTIVE", color: "#3b82f6",
      startDate: "2025-03-01", dueDate: "2025-05-31", progress: 45,
      tasks: [
        { id: 22, taskKey: "S-022", title: "데이터 마이그레이션 스크립트",
          startDate: "2025-03-01", dueDate: "2025-04-15", progress: 60,
          status: "in_progress", assignee: "이민정" },
        { id: 23, taskKey: "S-023", title: "스테이징 환경 검증",
          startDate: "2025-04-16", dueDate: "2025-05-15", progress: 0,
          status: "todo", assignee: "박서준" },
        { id: 24, taskKey: "S-024", title: "운영 배포 및 모니터링",
          startDate: "2025-05-16", dueDate: "2025-05-31", progress: 0,
          status: "todo", assignee: "이민정" },
      ],
    },
  ],
};

const MOCK_PORTFOLIO_TIMELINE: TimelineProject[] = [
  { id: 1, name: "스마트 채팅 시스템",
    startDate: "2024-10-01", dueDate: "2025-04-30",
    progress: 72, status: "active", color: "#3b82f6" },
  { id: 2, name: "클라우드 인프라 전환",
    startDate: "2025-01-15", dueDate: "2025-05-31",
    progress: 45, status: "active", color: "#22c55e" },
  { id: 3, name: "레거시 모놀리식 분리",
    startDate: "2025-03-01", dueDate: "2025-08-31",
    progress: 10, status: "active", color: "#a855f7" },
  { id: 4, name: "보안 감사 대응",
    startDate: "2025-02-01", dueDate: "2025-03-31",
    progress: 100, status: "done", color: "#6b7280" },
];

export async function getProjectTimeline(
  projectId: number,
): Promise<TimelineMilestone[]> {
  return MOCK_PROJECT_TIMELINE[projectId] ?? [];
}

export async function getPortfolioTimeline(): Promise<TimelineProject[]> {
  return MOCK_PORTFOLIO_TIMELINE;
}
