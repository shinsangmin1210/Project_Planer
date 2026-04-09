import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getIssues, getIssueById,
  createIssue, updateIssue, deleteIssue, createIssueComment,
} from "@/api/issues";
import type { IssueCreateRequest, IssueCommentCreateRequest } from "@/types/issue.types";
import { toast } from "sonner";

export function useIssues(projectId?: number) {
  return useQuery({
    queryKey: ["issues", projectId],
    queryFn: () => getIssues(projectId),
  });
}

export function useIssueDetail(issueId: number | null) {
  return useQuery({
    queryKey: ["issue", issueId],
    queryFn: () => getIssueById(issueId!),
    enabled: !!issueId,
  });
}

export function useCreateIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ projectId, ...data }: { projectId: number } & IssueCreateRequest) =>
      createIssue(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast.success("이슈가 등록되었습니다");
    },
    onError: () => toast.error("이슈 등록에 실패했습니다"),
  });
}

export function useUpdateIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Partial<IssueCreateRequest & { status: string }>) =>
      updateIssue(id, data),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      queryClient.invalidateQueries({ queryKey: ["issue", id] });
      toast.success("이슈가 수정되었습니다");
    },
    onError: () => toast.error("이슈 수정에 실패했습니다"),
  });
}

export function useDeleteIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteIssue(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast.success("이슈가 삭제되었습니다");
    },
    onError: () => toast.error("이슈 삭제에 실패했습니다"),
  });
}

export function useCreateIssueComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ issueId, ...data }: { issueId: number } & IssueCommentCreateRequest) =>
      createIssueComment(issueId, data),
    onSuccess: (_data, { issueId }) => {
      queryClient.invalidateQueries({ queryKey: ["issue", issueId] });
      queryClient.invalidateQueries({ queryKey: ["issues"] });
      toast.success("조치 내역이 등록되었습니다");
    },
    onError: () => toast.error("조치 등록에 실패했습니다"),
  });
}
