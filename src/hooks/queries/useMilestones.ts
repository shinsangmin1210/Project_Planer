import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMilestones, createMilestone, updateMilestone, deleteMilestone } from "@/api/milestones";
import type { MilestoneCreateRequest } from "@/types/milestone.types";
import { toast } from "sonner";

export function useMilestones(projectId: number, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["milestones", projectId],
    queryFn: () => getMilestones(projectId),
    enabled: (options?.enabled ?? true) && !!projectId,
  });
}

export function useCreateMilestone(projectId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: MilestoneCreateRequest) => createMilestone(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["milestones", projectId] });
      toast.success("마일스톤이 추가되었습니다");
    },
    onError: () => toast.error("마일스톤 추가에 실패했습니다"),
  });
}

export function useUpdateMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Partial<MilestoneCreateRequest>) =>
      updateMilestone(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["milestones"] });
      toast.success("마일스톤이 수정되었습니다");
    },
    onError: () => toast.error("마일스톤 수정에 실패했습니다"),
  });
}

export function useDeleteMilestone() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteMilestone(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["milestones"] });
      toast.success("마일스톤이 삭제되었습니다");
    },
    onError: () => toast.error("마일스톤 삭제에 실패했습니다"),
  });
}
