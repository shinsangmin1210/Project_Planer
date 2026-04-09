import { useState } from "react";
import { Plus, LayoutGrid, List } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SprintCard } from "@/components/sprint/SprintCard";
import { SprintModal } from "@/components/sprint/SprintModal";
import { KanbanBoard } from "@/components/sprint/KanbanBoard";
import {
  useSprints, useAllSprints,
  useCreateSprint, useUpdateSprint, useDeleteSprint,
} from "@/hooks/queries/useSprints";
import { useTasks, useUpdateTask } from "@/hooks/queries/useTasks";
import { useProjects } from "@/hooks/queries/useProjects";
import { useModeStore } from "@/store/modeStore";
import { cn } from "@/lib/utils";
import type { Sprint, SprintStatus, SprintCreateRequest } from "@/types/sprint.types";
import type { TaskStatus } from "@/types/mode.types";

type TabValue = "all" | SprintStatus;
type ViewMode = "list" | "kanban";

const STATUS_TABS: { value: TabValue; label: string }[] = [
  { value: "all",       label: "전체" },
  { value: "active",    label: "진행중" },
  { value: "planning",  label: "계획" },
  { value: "completed", label: "완료" },
];

// ────────────────────────────────────────────────────────────
// 단일 모드 뷰
// ────────────────────────────────────────────────────────────
function SingleSprintView() {
  const { activeProjectId, activeProjectName } = useModeStore();
  const { data: sprints = [], isLoading } = useSprints(activeProjectId);
  const { data: tasks = [] } = useTasks({ projectId: activeProjectId ?? 0 });
  const createSprint = useCreateSprint();
  const updateSprint = useUpdateSprint();
  const deleteSprint = useDeleteSprint();
  const updateTask   = useUpdateTask();

  const [viewMode, setViewMode]       = useState<ViewMode>("list");
  const [tab, setTab]                 = useState<TabValue>("all");
  const [modalOpen, setModalOpen]     = useState(false);
  const [editTarget, setEditTarget]   = useState<Sprint | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Sprint | null>(null);

  const filtered = tab === "all" ? sprints : sprints.filter((s) => s.status === tab);
  const activeSprint = sprints.find((s) => s.status === "active");

  async function handleSubmit(data: SprintCreateRequest) {
    if (!activeProjectId) return;
    if (editTarget) await updateSprint.mutateAsync({ id: editTarget.id, ...data });
    else await createSprint.mutateAsync({ projectId: activeProjectId, ...data });
  }

  async function handleStatusChange(taskId: number, newStatus: TaskStatus) {
    await updateTask.mutateAsync({ id: taskId, status: newStatus });
  }

  return (
    <>
      {/* Active sprint banner */}
      {activeSprint && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-3 mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-blue-500 font-medium mb-0.5">현재 진행 스프린트</p>
            <p className="text-sm font-semibold text-blue-900">{activeSprint.name}</p>
            {activeSprint.goal && <p className="text-xs text-blue-600 mt-0.5">{activeSprint.goal}</p>}
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-blue-700">
              {activeSprint.taskStats.total > 0
                ? Math.round((activeSprint.taskStats.done / activeSprint.taskStats.total) * 100)
                : 0}%
            </p>
            <p className="text-xs text-blue-400">
              {activeSprint.taskStats.done}/{activeSprint.taskStats.total}건 완료
            </p>
          </div>
        </div>
      )}

      {/* View toggle + Status tabs */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        {/* Status tabs (list 모드에서만) */}
        {viewMode === "list" && (
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            {STATUS_TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => setTab(t.value)}
                className={cn(
                  "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                  tab === t.value
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700",
                )}
              >
                {t.label}
                <span className="ml-1.5 text-gray-400">
                  {t.value === "all" ? sprints.length : sprints.filter((s) => s.status === t.value).length}
                </span>
              </button>
            ))}
          </div>
        )}

        {viewMode === "kanban" && (
          <p className="text-xs text-gray-500">
            현재 스프린트 태스크 <strong className="text-gray-700">{tasks.length}건</strong> · 카드를 드래그해 상태를 변경하세요
          </p>
        )}

        {/* View mode toggle */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1 ml-auto">
          <button
            onClick={() => setViewMode("list")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
              viewMode === "list" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700",
            )}
          >
            <List size={12} /> 목록
          </button>
          <button
            onClick={() => setViewMode("kanban")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
              viewMode === "kanban" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700",
            )}
          >
            <LayoutGrid size={12} /> 칸반
          </button>
        </div>
      </div>

      {/* Content */}
      {viewMode === "kanban" ? (
        tasks.length === 0 ? (
          <EmptyState message="태스크가 없습니다" className="py-16" />
        ) : (
          <KanbanBoard tasks={tasks} onStatusChange={handleStatusChange} />
        )
      ) : isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 bg-white border border-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState message="해당하는 스프린트가 없습니다" className="py-16" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((sprint) => (
            <SprintCard
              key={sprint.id}
              sprint={sprint}
              onEdit={(s) => { setEditTarget(s); setModalOpen(true); }}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <SprintModal
        open={modalOpen}
        onOpenChange={(open) => { setModalOpen(open); if (!open) setEditTarget(null); }}
        initial={editTarget}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="스프린트 삭제"
        description={`"${deleteTarget?.name}" 스프린트를 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) await deleteSprint.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      <p className="mt-4 text-xs text-gray-400">
        프로젝트: <strong className="text-gray-600">{activeProjectName}</strong>
      </p>
    </>
  );
}

// ────────────────────────────────────────────────────────────
// 포트폴리오 모드 뷰
// ────────────────────────────────────────────────────────────
function PortfolioSprintView() {
  const { data: allSprints = [], isLoading } = useAllSprints();
  const { data: projects = [] } = useProjects();
  const createSprint = useCreateSprint();
  const updateSprint = useUpdateSprint();
  const deleteSprint = useDeleteSprint();

  const [tab, setTab]               = useState<TabValue>("all");
  const [projectFilter, setProjectFilter] = useState<number | "all">("all");
  const [modalOpen, setModalOpen]   = useState(false);
  const [editTarget, setEditTarget]     = useState<Sprint | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Sprint | null>(null);

  type SprintWithProject = Sprint & { projectId: number };

  const filtered: SprintWithProject[] = (allSprints as SprintWithProject[]).filter((s) => {
    if (tab !== "all" && s.status !== tab) return false;
    if (projectFilter !== "all" && s.projectId !== projectFilter) return false;
    return true;
  });

  const activeCount = allSprints.filter((s) => s.status === "active").length;

  async function handleSubmit(data: SprintCreateRequest) {
    const pid = projectFilter !== "all" ? projectFilter : (projects[0]?.id ?? 1);
    if (editTarget) await updateSprint.mutateAsync({ id: editTarget.id, ...data });
    else await createSprint.mutateAsync({ projectId: pid, ...data });
  }

  return (
    <>
      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: "전체 스프린트", value: allSprints.length },
          { label: "진행중",        value: activeCount },
          { label: "계획",          value: allSprints.filter((s) => s.status === "planning").length },
          { label: "완료",          value: allSprints.filter((s) => s.status === "completed").length },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-xl border border-gray-200 px-4 py-3">
            <p className="text-xs text-gray-500">{item.label}</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {STATUS_TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                tab === t.value
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={projectFilter === "all" ? "all" : String(projectFilter)}
          onChange={(e) => setProjectFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">전체 프로젝트</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-44 bg-white border border-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState message="해당하는 스프린트가 없습니다" className="py-16" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((sprint) => (
            <SprintCard
              key={sprint.id}
              sprint={sprint}
              projectName={projects.find((p) => p.id === sprint.projectId)?.name}
              onEdit={(s) => { setEditTarget(s); setModalOpen(true); }}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <SprintModal
        open={modalOpen}
        onOpenChange={(open) => { setModalOpen(open); if (!open) setEditTarget(null); }}
        initial={editTarget}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="스프린트 삭제"
        description={`"${deleteTarget?.name}" 스프린트를 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) await deleteSprint.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </>
  );
}

// ────────────────────────────────────────────────────────────
// 페이지
// ────────────────────────────────────────────────────────────
export default function SprintPage() {
  const { mode, activeProjectId } = useModeStore();
  const createSprint = useCreateSprint();
  const [modalOpen, setModalOpen] = useState(false);

  const isSingle = mode === "single" && !!activeProjectId;

  return (
    <div>
      <PageHeader
        title="스프린트"
        subtitle={isSingle ? "현재 프로젝트의 스프린트 관리" : "전체 프로젝트 스프린트 현황"}
        action={
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-white bg-gray-900 rounded-lg hover:bg-gray-700"
          >
            <Plus size={14} /> 스프린트 생성
          </button>
        }
      />

      {isSingle ? <SingleSprintView /> : <PortfolioSprintView />}

      <SprintModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSubmit={async (data) => {
          const pid = mode === "single" && activeProjectId ? activeProjectId : 1;
          await createSprint.mutateAsync({ projectId: pid, ...data });
        }}
      />
    </div>
  );
}
