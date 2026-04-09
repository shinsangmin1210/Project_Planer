import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getSprintsByProject, getAllSprints,
  createSprint, updateSprint, deleteSprint,
} from "@/api/sprints";
import type { SprintCreateRequest, SprintUpdateRequest } from "@/types/sprint.types";
import { toast } from "sonner";

export function useSprints(projectId: number | null) {
  return useQuery({
    queryKey: ["sprints", projectId],
    queryFn: () => getSprintsByProject(projectId!),
    enabled: !!projectId,
  });
}

export function useAllSprints() {
  return useQuery({
    queryKey: ["sprints", "all"],
    queryFn: getAllSprints,
  });
}

export function useCreateSprint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, ...data }: { projectId: number } & SprintCreateRequest) =>
      createSprint(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sprints"] });
      toast.success("스프린트가 생성되었습니다");
    },
    onError: () => toast.error("스프린트 생성에 실패했습니다"),
  });
}

export function useUpdateSprint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & SprintUpdateRequest) =>
      updateSprint(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sprints"] });
      toast.success("스프린트가 수정되었습니다");
    },
    onError: () => toast.error("스프린트 수정에 실패했습니다"),
  });
}

export function useDeleteSprint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteSprint(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sprints"] });
      toast.success("스프린트가 삭제되었습니다");
    },
    onError: () => toast.error("스프린트 삭제에 실패했습니다"),
  });
}
