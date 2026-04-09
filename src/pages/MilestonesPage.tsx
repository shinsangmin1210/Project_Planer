import { useMemo, useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useModeStore } from "@/store/modeStore";
import { useMilestones, useCreateMilestone, useUpdateMilestone, useDeleteMilestone } from "@/hooks/queries/useMilestones";
import { MilestoneCard } from "@/components/milestone/MilestoneCard";
import { MilestoneModal } from "@/components/milestone/MilestoneModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import type { Milestone } from "@/types/milestone.types";

const STATUS_TABS = [
  { value: "all",      label: "전체" },
  { value: "ACTIVE",   label: "진행중" },
  { value: "UPCOMING", label: "예정" },
  { value: "DELAYED",  label: "지연" },
  { value: "DONE",     label: "완료" },
] as const;

export default function MilestonesPage() {
  const { mode, activeProjectId, resetMode } = useModeStore();

  useEffect(() => {
    if (mode === "single" && !activeProjectId) resetMode();
  }, [mode, activeProjectId, resetMode]);

  if (mode !== "single" || !activeProjectId) {
    return <Navigate to="/projects" replace />;
  }

  const [activeTab, setActiveTab] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Milestone | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Milestone | null>(null);

  const { data: milestones = [], isLoading } = useMilestones(activeProjectId);
  const { mutateAsync: createMilestone } = useCreateMilestone(activeProjectId);
  const { mutateAsync: updateMilestone } = useUpdateMilestone();
  const { mutateAsync: deleteMilestone, isPending: isDeleting } = useDeleteMilestone();

  const filtered = useMemo(
    () => (activeTab === "all" ? milestones : milestones.filter((m) => m.status === activeTab)),
    [milestones, activeTab]
  );

  function handleEdit(milestone: Milestone) {
    setEditTarget(milestone);
    setModalOpen(true);
  }

  function handleModalOpenChange(open: boolean) {
    setModalOpen(open);
    if (!open) setEditTarget(null);
  }

  return (
    <div>
      <PageHeader
        title="마일스톤"
        action={
          <button
            type="button"
            onClick={() => { setEditTarget(null); setModalOpen(true); }}
            className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-700 transition-colors"
          >
            + 마일스톤 추가
          </button>
        }
      />

      {/* 상태 필터 탭 */}
      <div className="flex gap-1 mb-6">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
              activeTab === tab.value
                ? "bg-gray-900 text-white"
                : "text-gray-600 hover:bg-gray-100"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 h-48 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState message="해당 상태의 마일스톤이 없습니다" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((ms) => (
            <MilestoneCard
              key={ms.id}
              milestone={ms}
              onEdit={handleEdit}
              onDelete={(m) => setDeleteTarget(m)}
            />
          ))}
        </div>
      )}

      <MilestoneModal
        open={modalOpen}
        onOpenChange={handleModalOpenChange}
        initial={editTarget}
        onSubmit={async (data) => {
          if (editTarget) await updateMilestone({ id: editTarget.id, ...data });
          else await createMilestone(data);
        }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        description={`"${deleteTarget?.name}" 마일스톤을 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) { await deleteMilestone(deleteTarget.id); setDeleteTarget(null); }
        }}
        isLoading={isDeleting}
      />
    </div>
  );
}
