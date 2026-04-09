import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useModeStore } from "@/store/modeStore";
import { useProjects } from "@/hooks/queries/useProjects";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/queries/useTasks";
import { TaskTable } from "@/components/task/TaskTable";
import { TaskModal } from "@/components/task/TaskModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { useTerms } from "@/hooks/useTerms";
import type { Task } from "@/types/task.types";

export default function TasksPage() {
  const { mode, activeProjectId } = useModeStore();
  const terms = useTerms();

  if (mode !== "portfolio") return <Navigate to="/schedules" replace />;

  const [selectedProjectId, setSelectedProjectId] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const { data: projects = [] } = useProjects();
  const { data: tasks = [], isLoading } = useTasks({
    projectId: selectedProjectId !== "all" ? selectedProjectId : (activeProjectId ?? 1),
  });

  const { mutateAsync: createTask } = useCreateTask();
  const { mutateAsync: updateTask } = useUpdateTask();
  const { mutateAsync: deleteTask, isPending: isDeleting } = useDeleteTask();

  const filtered = useMemo(
    () => selectedProjectId === "all" ? tasks : tasks.filter((t) => t.milestoneId !== undefined),
    [tasks, selectedProjectId]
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

      <div className="flex items-center gap-3 mb-4">
        <select
          value={String(selectedProjectId)}
          onChange={(e) => setSelectedProjectId(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">전체 프로젝트</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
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
        onSubmit={async (data) => {
          if (editTarget) await updateTask({ id: editTarget.id, ...data });
          else await createTask(data as Parameters<typeof createTask>[0]);
        }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        description={`"${deleteTarget?.title}" 태스크를 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) { await deleteTask(deleteTarget.id); setDeleteTarget(null); }
        }}
        isLoading={isDeleting}
      />
    </div>
  );
}
