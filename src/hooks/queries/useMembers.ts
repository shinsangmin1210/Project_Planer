import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getMembers, getProjectMembers,
  inviteMember, updateMemberRole, deleteMember,
  addProjectMember, removeProjectMember, updateProjectMemberRole,
} from "@/api/members";
import type { SystemRole, ProjectRole } from "@/types/member.types";
import type { ProjectMemberAddRequest } from "@/types/member.types";
import { toast } from "sonner";

export function useMembers() {
  return useQuery({
    queryKey: ["members"],
    queryFn: getMembers,
  });
}

export function useProjectMembers(projectId: number | null) {
  return useQuery({
    queryKey: ["members", "project", projectId],
    queryFn: () => getProjectMembers(projectId!),
    enabled: !!projectId,
  });
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; email: string; role: SystemRole }) =>
      inviteMember(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("팀원이 초대되었습니다");
    },
    onError: () => toast.error("팀원 초대에 실패했습니다"),
  });
}

export function useUpdateMemberRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: number; role: SystemRole }) =>
      updateMemberRole(id, role),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("역할이 변경되었습니다");
    },
    onError: () => toast.error("역할 변경에 실패했습니다"),
  });
}

export function useDeleteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteMember(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success("팀원이 삭제되었습니다");
    },
    onError: () => toast.error("팀원 삭제에 실패했습니다"),
  });
}

export function useAddProjectMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, ...data }: { projectId: number } & ProjectMemberAddRequest) =>
      addProjectMember(projectId, data),
    onSuccess: (_data, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["members", "project", projectId] });
      toast.success("팀원이 추가되었습니다");
    },
    onError: () => toast.error("팀원 추가에 실패했습니다"),
  });
}

export function useRemoveProjectMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, memberId }: { projectId: number; memberId: number }) =>
      removeProjectMember(projectId, memberId),
    onSuccess: (_data, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["members", "project", projectId] });
      toast.success("팀원이 제거되었습니다");
    },
    onError: () => toast.error("팀원 제거에 실패했습니다"),
  });
}

export function useUpdateProjectMemberRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, memberId, role }: { projectId: number; memberId: number; role: ProjectRole }) =>
      updateProjectMemberRole(projectId, memberId, role),
    onSuccess: (_data, { projectId }) => {
      queryClient.invalidateQueries({ queryKey: ["members", "project", projectId] });
      toast.success("역할이 변경되었습니다");
    },
    onError: () => toast.error("역할 변경에 실패했습니다"),
  });
}
