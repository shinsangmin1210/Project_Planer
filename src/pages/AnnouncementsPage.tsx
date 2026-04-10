import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Pin, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useModeStore } from "@/store/modeStore";
import { useAuthStore } from "@/store/authStore";
import {
  useAnnouncements,
  useCreateAnnouncement,
  useUpdateAnnouncement,
  useDeleteAnnouncement,
} from "@/hooks/queries/useAnnouncements";
import type { Announcement, AnnouncementCreateRequest } from "@/api/announcements";
import { cn } from "@/lib/utils";

const schema = z.object({
  title:     z.string().min(1, "제목을 입력하세요"),
  content:   z.string().min(1, "내용을 입력하세요"),
  isPinned:  z.boolean(),
});
type FormValues = z.infer<typeof schema>;

// ── 모달 ─────────────────────────────────────────
function AnnouncementModal({
  open,
  onClose,
  initial,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onClose: () => void;
  initial: Announcement | null;
  onSubmit: (data: FormValues) => Promise<void>;
  isPending: boolean;
}) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? { title: initial.title, content: initial.content, isPinned: initial.isPinned }
      : { title: "", content: "", isPinned: false },
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">
          {initial ? "공지사항 수정" : "공지사항 등록"}
        </h2>
        <form onSubmit={handleSubmit(async (data) => { await onSubmit(data); reset(); })} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">제목</label>
            <input
              {...register("title")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">내용</label>
            <textarea
              {...register("content")}
              rows={5}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            />
            {errors.content && <p className="text-xs text-red-500 mt-1">{errors.content.message}</p>}
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register("isPinned")} className="rounded border-gray-300" />
            <span className="text-sm text-gray-700">상단 고정</span>
          </label>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 py-2.5 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 disabled:opacity-50"
            >
              {initial ? "수정" : "등록"}
            </button>
            <button
              type="button"
              onClick={() => { reset(); onClose(); }}
              className="flex-1 py-2.5 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50"
            >
              취소
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── 공지사항 카드 ────────────────────────────────
function AnnouncementCard({
  announcement,
  canEdit,
  onEdit,
  onDelete,
}: {
  announcement: Announcement;
  canEdit: boolean;
  onEdit: (a: Announcement) => void;
  onDelete: (a: Announcement) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const date = new Date(announcement.createdAt).toLocaleDateString("ko-KR", {
    year: "numeric", month: "long", day: "numeric",
  });

  return (
    <div className={cn(
      "bg-white rounded-xl border p-4 transition-shadow hover:shadow-sm",
      announcement.isPinned ? "border-violet-200" : "border-gray-200",
    )}>
      <div className="flex items-start gap-3">
        {announcement.isPinned && (
          <Pin size={14} className="text-violet-500 mt-0.5 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1.5 text-left flex-1 min-w-0"
            >
              <span className={cn(
                "font-medium text-sm truncate",
                announcement.isPinned ? "text-violet-900" : "text-gray-900",
              )}>
                {announcement.title}
              </span>
              {expanded ? (
                <ChevronUp size={14} className="text-gray-400 shrink-0" />
              ) : (
                <ChevronDown size={14} className="text-gray-400 shrink-0" />
              )}
            </button>
            {canEdit && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onEdit(announcement)}
                  className="p-1.5 text-gray-400 hover:text-blue-500 rounded transition-colors"
                >
                  <Pencil size={13} />
                </button>
                <button
                  onClick={() => onDelete(announcement)}
                  className="p-1.5 text-gray-400 hover:text-red-500 rounded transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
            <span>{announcement.author}</span>
            <span>·</span>
            <span>{date}</span>
            {announcement.projectId && (
              <>
                <span>·</span>
                <span className="text-violet-500">프로젝트 공지</span>
              </>
            )}
          </div>

          {expanded && (
            <p className="mt-3 text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
              {announcement.content}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── 메인 페이지 ──────────────────────────────────
export default function AnnouncementsPage() {
  const { mode, activeProjectId } = useModeStore();
  const currentUser = useAuthStore((s) => s.user);
  const canEdit = currentUser?.role === "ADMIN" || currentUser?.role === "PM";

  const projectId = mode === "single" ? (activeProjectId ?? undefined) : undefined;
  const { data: announcements = [], isLoading } = useAnnouncements(projectId);

  const createAnnouncement = useCreateAnnouncement();
  const updateAnnouncement = useUpdateAnnouncement();
  const deleteAnnouncement = useDeleteAnnouncement();

  const [modalOpen, setModalOpen]     = useState(false);
  const [editTarget, setEditTarget]   = useState<Announcement | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);

  // 핀 고정 항목을 상단으로 정렬
  const sorted = [...announcements].sort((a, b) => {
    if (a.isPinned === b.isPinned) return 0;
    return a.isPinned ? -1 : 1;
  });

  function openCreate() {
    setEditTarget(null);
    setModalOpen(true);
  }

  function openEdit(a: Announcement) {
    setEditTarget(a);
    setModalOpen(true);
  }

  async function handleSubmit(data: AnnouncementCreateRequest) {
    const author = currentUser?.name ?? "알 수 없음";
    if (editTarget) {
      await updateAnnouncement.mutateAsync({ id: editTarget.id, ...data });
    } else {
      await createAnnouncement.mutateAsync({ data: { ...data, projectId }, author });
    }
    setModalOpen(false);
    setEditTarget(null);
  }

  const isPending = createAnnouncement.isPending || updateAnnouncement.isPending;

  return (
    <div>
      <PageHeader
        title="공지사항"
        subtitle={mode === "single" ? "프로젝트 및 전사 공지를 확인합니다" : "전사 공지사항을 관리합니다"}
        action={
          canEdit ? (
            <button
              onClick={openCreate}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-white bg-violet-600 rounded-lg hover:bg-violet-700"
            >
              <Plus size={14} /> 공지 등록
            </button>
          ) : null
        }
      />

      {isLoading ? (
        <div className="flex items-center justify-center h-40 text-sm text-gray-400">
          불러오는 중...
        </div>
      ) : sorted.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-sm text-gray-400">
          등록된 공지사항이 없습니다
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((a) => (
            <AnnouncementCard
              key={a.id}
              announcement={a}
              canEdit={canEdit}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <AnnouncementModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditTarget(null); }}
        initial={editTarget}
        onSubmit={handleSubmit}
        isPending={isPending}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="공지사항 삭제"
        description={`"${deleteTarget?.title}" 공지사항을 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) await deleteAnnouncement.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
