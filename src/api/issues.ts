import type {
  Issue,
  IssueDetail,
  IssueComment,
  IssueCreateRequest,
  IssueCommentCreateRequest,
} from "@/types/issue.types";
import type { Priority } from "@/types/mode.types";

let nextIssueId = 300;
let nextCommentId = 500;

const MOCK_COMMENTS: Record<number, IssueComment[]> = {
  1: [
    {
      id: 1, author: "이민정",
      content: "재현 경로 확인했습니다. 로그인 후 바로 발생합니다.",
      actionType: "comment", createdAt: "2025-03-02T10:30:00Z",
    },
    {
      id: 2, author: "박서준",
      content: "담당자를 이민정으로 변경합니다.",
      actionType: "reassign", createdAt: "2025-03-03T14:00:00Z",
    },
  ],
  2: [
    {
      id: 3, author: "신상민",
      content: "상태를 in_progress로 변경합니다.",
      actionType: "status_change", createdAt: "2025-03-10T09:00:00Z",
    },
  ],
};

const MOCK_ISSUES: Issue[] = [
  {
    id: 1, projectId: 1, taskId: 10, taskTitle: "채팅 암호화 구현",
    title: "암호화 키 생성 시 간헐적 오류 발생",
    description: "특정 환경에서 암호화 키 생성 중 NullPointerException이 간헐적으로 발생합니다.",
    type: "bug", status: "in_progress", priority: "high",
    reporter: "신상민", assignee: "이민정", dueDate: "2025-03-28",
    commentCount: 2, createdAt: "2025-03-01T08:00:00Z",
  },
  {
    id: 2, projectId: 1, taskId: 12, taskTitle: "파일 첨부 기능",
    title: "파일 첨부 시 5MB 초과 파일 처리 방안",
    description: "5MB를 초과하는 파일 첨부 시 에러 메시지가 불명확합니다. UX 개선이 필요합니다.",
    type: "improvement", status: "open", priority: "medium",
    reporter: "박서준", assignee: "김지은", dueDate: "2025-04-05",
    commentCount: 1, createdAt: "2025-03-05T11:00:00Z",
  },
  {
    id: 3, projectId: 1,
    title: "다크모드 지원 요청",
    description: "사용자 요청으로 다크모드 테마 지원이 필요합니다.",
    type: "feature", status: "open", priority: "low",
    reporter: "이민정", assignee: "신상민",
    commentCount: 0, createdAt: "2025-03-08T15:00:00Z",
  },
  {
    id: 4, projectId: 1, taskId: 14, taskTitle: "QA 테스트 케이스 작성",
    title: "테스트 커버리지 기준 문의",
    description: "QA 단계에서 적용할 코드 커버리지 기준을 확인하고 싶습니다.",
    type: "question", status: "resolved", priority: "low",
    reporter: "김지은", assignee: "박서준", resolvedAt: "2025-03-15T10:00:00Z",
    commentCount: 0, createdAt: "2025-03-09T09:00:00Z",
  },
  {
    id: 5, projectId: 2,
    title: "마이그레이션 롤백 시나리오 부재",
    description: "마이그레이션 도중 장애 발생 시 롤백 절차가 없습니다.",
    type: "bug", status: "open", priority: "critical",
    reporter: "이민정", assignee: "박서준",
    commentCount: 0, createdAt: "2025-03-12T10:00:00Z",
  },
];

export async function getIssues(projectId?: number): Promise<Issue[]> {
  if (!projectId) return MOCK_ISSUES;
  return MOCK_ISSUES.filter((i) => i.projectId === projectId);
}

export async function getIssueById(issueId: number): Promise<IssueDetail> {
  const issue = MOCK_ISSUES.find((i) => i.id === issueId);
  if (!issue) throw new Error("Issue not found");
  return { ...issue, comments: MOCK_COMMENTS[issueId] ?? [] };
}

export async function createIssue(
  projectId: number,
  data: IssueCreateRequest,
): Promise<{ id: number }> {
  const id = nextIssueId++;
  const newIssue: Issue = {
    id,
    projectId,
    taskId: data.taskId,
    taskTitle: undefined,
    title: data.title,
    description: data.description,
    type: data.type,
    status: "open",
    priority: data.priority as Priority,
    reporter: data.reporter,
    assignee: data.assignee,
    dueDate: data.dueDate,
    commentCount: 0,
    createdAt: new Date().toISOString(),
  };
  MOCK_ISSUES.push(newIssue);
  return { id };
}

export async function updateIssue(
  issueId: number,
  data: Partial<IssueCreateRequest & { status: string }>,
): Promise<{ id: number }> {
  const issue = MOCK_ISSUES.find((i) => i.id === issueId);
  if (issue) Object.assign(issue, data);
  return { id: issueId };
}

export async function deleteIssue(issueId: number): Promise<void> {
  const idx = MOCK_ISSUES.findIndex((i) => i.id === issueId);
  if (idx !== -1) MOCK_ISSUES.splice(idx, 1);
}

export async function createIssueComment(
  issueId: number,
  data: IssueCommentCreateRequest,
): Promise<{ id: number }> {
  const id = nextCommentId++;
  const comment: IssueComment = {
    id,
    author: data.author,
    content: data.content,
    actionType: data.actionType,
    createdAt: new Date().toISOString(),
  };
  if (!MOCK_COMMENTS[issueId]) MOCK_COMMENTS[issueId] = [];
  MOCK_COMMENTS[issueId].push(comment);
  const issue = MOCK_ISSUES.find((i) => i.id === issueId);
  if (issue) issue.commentCount++;
  return { id };
}
