import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useModeStore } from "@/store/modeStore";
import { useMilestones } from "@/hooks/queries/useMilestones";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/queries/useTasks";
import { TaskTable } from "@/components/task/TaskTable";
import { TaskModal } from "@/components/task/TaskModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { useTerms } from "@/hooks/useTerms";
import type { Task } from "@/types/task.types";

export default function SchedulesPage() {
  const { mode, activeProjectId, resetMode } = useModeStore();
  const terms = useTerms();

  useEffect(() => {
    if (mode === "single" && !activeProjectId) resetMode();
  }, [mode, activeProjectId, resetMode]);

  if (mode !== "single" || !activeProjectId) {
    return <Navigate to="/projects" replace />;
  }

  const [selectedMilestoneId, setSelectedMilestoneId] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const { data: milestones = [] } = useMilestones(activeProjectId);
  const { data: tasks = [], isLoading } = useTasks({
    milestoneId: selectedMilestoneId !== "all" ? selectedMilestoneId : undefined,
    projectId: activeProjectId,
  });

  const { mutateAsync: createTask } = useCreateTask();
  const { mutateAsync: updateTask } = useUpdateTask();
  const { mutateAsync: deleteTask, isPending: isDeleting } = useDeleteTask();

  const filtered = useMemo(
    () => selectedMilestoneId === "all" ? tasks : tasks.filter((t) => t.milestoneId === selectedMilestoneId),
    [tasks, selectedMilestoneId]
  );

  function handleModalOpenChange(open: boolean) {
    setModalOpen(open);
    if (!open) setEditTarget(null);
  }

  return (
    <div>
      <PageHeader
        title={terms.pageTitle}
        action={
          <button
            type="button"
            onClick={() => { setEditTarget(null); setModalOpen(true); }}
            className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-700"
          >
            {terms.newBtn}
          </button>
        }
      />

      {/* 필터 바 */}
      <div className="flex items-center gap-3 mb-4">
        <select
          value={String(selectedMilestoneId)}
          onChange={(e) => setSelectedMilestoneId(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">전체 마일스톤</option>
          {milestones.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="검색..."
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
        />
      </div>

      <TaskTable
        tasks={filtered}
        isLoading={isLoading}
        filterValue={search}
        onEdit={(task) => { setEditTarget(task); setModalOpen(true); }}
        onDelete={(task) => setDeleteTarget(task)}
      />

      <TaskModal
        open={modalOpen}
        onOpenChange={handleModalOpenChange}
        initial={editTarget}
        fixedMilestoneId={selectedMilestoneId !== "all" ? selectedMilestoneId : undefined}
        onSubmit={async (data) => {
          if (editTarget) await updateTask({ id: editTarget.id, ...data });
          else await createTask(data as Parameters<typeof createTask>[0]);
        }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        description={`"${deleteTarget?.title}" 일정을 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) { await deleteTask(deleteTarget.id); setDeleteTarget(null); }
        }}
        isLoading={isDeleting}
      />
    </div>
  );
}
