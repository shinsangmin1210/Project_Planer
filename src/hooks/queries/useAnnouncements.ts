import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement,
} from "@/api/announcements";
import type { AnnouncementCreateRequest } from "@/api/announcements";
import { toast } from "sonner";

export function useAnnouncements(projectId?: number) {
  return useQuery({
    queryKey: ["announcements", projectId],
    queryFn: () => getAnnouncements(projectId),
  });
}

export function useCreateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ data, author }: { data: AnnouncementCreateRequest; author: string }) =>
      createAnnouncement(data, author),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      toast.success("공지사항이 등록되었습니다");
    },
    onError: () => toast.error("공지사항 등록에 실패했습니다"),
  });
}

export function useUpdateAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Partial<AnnouncementCreateRequest>) =>
      updateAnnouncement(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      toast.success("공지사항이 수정되었습니다");
    },
    onError: () => toast.error("공지사항 수정에 실패했습니다"),
  });
}

export function useDeleteAnnouncement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteAnnouncement(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      toast.success("공지사항이 삭제되었습니다");
    },
    onError: () => toast.error("공지사항 삭제에 실패했습니다"),
  });
}
