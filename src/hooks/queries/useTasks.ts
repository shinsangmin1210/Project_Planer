import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTasksByMilestone, getTasksByProject, createTask, updateTask, deleteTask } from "@/api/tasks";
import { useModeStore } from "@/store/modeStore";
import type { TaskCreateRequest } from "@/types/task.types";
import { toast } from "sonner";

interface TaskQueryParams {
  milestoneId?: number;
  projectId?: number;
}

export function useTasks(params: TaskQueryParams) {
  const { mode } = useModeStore();
  return useQuery({
    queryKey: ["tasks", mode, params],
    queryFn: () =>
      mode === "single" && params.milestoneId
        ? getTasksByMilestone(params.milestoneId)
        : getTasksByProject(params.projectId ?? 0),
    enabled: !!(params.milestoneId || params.projectId),
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ milestoneId, ...data }: { milestoneId: number } & TaskCreateRequest) =>
      createTask(milestoneId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("일정이 추가되었습니다");
    },
    onError: () => toast.error("일정 추가에 실패했습니다"),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Partial<TaskCreateRequest>) =>
      updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("일정이 수정되었습니다");
    },
    onError: () => toast.error("일정 수정에 실패했습니다"),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("일정이 삭제되었습니다");
    },
    onError: () => toast.error("일정 삭제에 실패했습니다"),
  });
}
