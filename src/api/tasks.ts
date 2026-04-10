import type { Task, TaskCreateRequest } from "@/types/task.types";

let nextId = 200;

const MOCK_TASKS: Task[] = [
  { id: 10, taskKey: "S-010", title: "채팅 암호화 구현", milestoneId: 2, milestoneName: "개발 완료",
    status: "in_progress", priority: "high", category: "dev", assignee: "이민정",
    startDate: "2025-03-01", dueDate: "2025-03-28", progress: 60,
    estimatedHours: 16, actualHours: 10, subTasks: [] },
  { id: 11, taskKey: "S-011", title: "읽음 확인 기능", milestoneId: 2, milestoneName: "개발 완료",
    status: "done", priority: "medium", category: "dev", assignee: "박서준",
    startDate: "2025-03-01", dueDate: "2025-03-14", progress: 100,
    estimatedHours: 8, actualHours: 9, subTasks: [] },
  { id: 12, taskKey: "S-012", title: "파일 첨부 기능", milestoneId: 2, milestoneName: "개발 완료",
    status: "todo", priority: "medium", category: "dev", assignee: "김지은",
    startDate: "2025-03-20", dueDate: "2025-04-10", progress: 0,
    estimatedHours: 12, subTasks: [] },
  { id: 13, taskKey: "T-013", title: "UI 디자인 시스템 정의", milestoneId: 1, milestoneName: "설계 완료",
    status: "done", priority: "high", category: "design", assignee: "신상민",
    startDate: "2024-10-01", dueDate: "2024-11-15", progress: 100,
    estimatedHours: 20, actualHours: 22, subTasks: [] },
  { id: 14, taskKey: "S-014", title: "QA 테스트 케이스 작성", milestoneId: 3, milestoneName: "QA 완료",
    status: "todo", priority: "high", category: "qa", assignee: "이민정",
    startDate: "2025-04-16", dueDate: "2025-04-20", progress: 0,
    estimatedHours: 8, subTasks: [] },
  { id: 15, taskKey: "T-015", title: "API 명세 문서화", milestoneId: 1, milestoneName: "설계 완료",
    status: "done", priority: "low", category: "doc", assignee: "박서준",
    startDate: "2024-10-15", dueDate: "2024-11-30", progress: 100,
    estimatedHours: 6, actualHours: 5, subTasks: [] },
];

export async function getTasksByMilestone(
  milestoneId: number
): Promise<Task[]> {
  return MOCK_TASKS.filter((t) => t.milestoneId === milestoneId);
}

export async function getTasksByProject(
  _projectId: number
): Promise<Task[]> {
  return MOCK_TASKS;
}

export async function createTask(
  milestoneId: number,
  data: TaskCreateRequest
): Promise<{ id: number; taskKey: string }> {
  const id = nextId++;
  const taskKey = `S-${String(id).padStart(3, "0")}`;
  const ms = MOCK_TASKS.find((t) => t.milestoneId === milestoneId);
  const newTask: Task = {
    id, taskKey, title: data.title,
    description: data.description,
    milestoneId,
    milestoneName: ms?.milestoneName,
    status: data.status ?? "todo",
    priority: data.priority ?? "medium",
    category: data.category,
    assignee: data.assignee ?? "",
    startDate: data.startDate ?? "",
    dueDate: data.dueDate ?? "",
    progress: data.progress ?? 0,
    estimatedHours: data.estimatedHours,
    actualHours: data.actualHours,
    subTasks: [],
  };
  MOCK_TASKS.push(newTask);
  return { id, taskKey };
}

export async function updateTask(
  taskId: number,
  data: Partial<TaskCreateRequest>
): Promise<{ id: number; updatedAt: string }> {
  const task = MOCK_TASKS.find((t) => t.id === taskId);
  if (task) {
    const { subTasks, ...rest } = data;
    Object.assign(task, rest);
    if (subTasks !== undefined) task.subTasks = subTasks;
  }
  return { id: taskId, updatedAt: new Date().toISOString() };
}

export async function deleteTask(taskId: number): Promise<void> {
  const idx = MOCK_TASKS.findIndex((t) => t.id === taskId);
  if (idx !== -1) MOCK_TASKS.splice(idx, 1);
}
