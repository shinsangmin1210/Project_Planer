import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { IssueTable } from "@/components/issue/IssueTable";
import { IssueModal } from "@/components/issue/IssueModal";
import { IssueDetail } from "@/components/issue/IssueDetail";
import { useIssues, useCreateIssue, useUpdateIssue, useDeleteIssue } from "@/hooks/queries/useIssues";
import { useModeStore } from "@/store/modeStore";
import type { Issue, IssueStatus, IssueType, IssueCreateRequest } from "@/types/issue.types";
import { cn } from "@/lib/utils";

const STATUS_TABS: { value: "all" | IssueStatus; label: string }[] = [
  { value: "all",         label: "전체" },
  { value: "open",        label: "오픈" },
  { value: "in_progress", label: "진행중" },
  { value: "resolved",    label: "해결" },
  { value: "closed",      label: "종료" },
];

const TYPE_OPTIONS: { value: "all" | IssueType; label: string }[] = [
  { value: "all",         label: "전체 타입" },
  { value: "bug",         label: "버그" },
  { value: "feature",     label: "기능" },
  { value: "improvement", label: "개선" },
  { value: "question",    label: "문의" },
];

export default function IssuesPage() {
  const { mode, activeProjectId } = useModeStore();
  const projectId = mode === "single" ? (activeProjectId ?? undefined) : undefined;

  const { data: issues = [], isLoading } = useIssues(projectId);
  const createIssue = useCreateIssue();
  const updateIssue = useUpdateIssue();
  const deleteIssue = useDeleteIssue();

  const [statusTab, setStatusTab] = useState<"all" | IssueStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | IssueType>("all");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Issue | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Issue | null>(null);
  const [detailTarget, setDetailTarget] = useState<Issue | null>(null);

  const filtered = issues.filter((i) => {
    if (statusTab !== "all" && i.status !== statusTab) return false;
    if (typeFilter !== "all" && i.type !== typeFilter) return false;
    return true;
  });

  async function handleSubmit(data: IssueCreateRequest) {
    const pid = activeProjectId ?? 1;
    if (editTarget) {
      await updateIssue.mutateAsync({ id: editTarget.id, ...data });
    } else {
      await createIssue.mutateAsync({ projectId: pid, ...data });
    }
  }

  function openCreate() {
    setEditTarget(null);
    setModalOpen(true);
  }

  function openEdit(issue: Issue) {
    setEditTarget(issue);
    setModalOpen(true);
  }

  return (
    <div>
      <PageHeader
        title="이슈 관리"
        subtitle="버그, 기능 요청, 개선 사항을 추적합니다"
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-white bg-violet-600 rounded-lg hover:bg-violet-700"
          >
            <Plus size={14} /> 이슈 등록
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
        {/* Status tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusTab(tab.value)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
                statusTab === tab.value
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-1">
          {/* Type filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="이슈 검색"
              className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>
        </div>
      </div>

      {/* Summary counts */}
      <div className="flex items-center gap-4 mb-3 text-xs text-gray-500">
        <span>전체 <strong className="text-gray-900">{issues.length}</strong></span>
        <span>오픈 <strong className="text-red-600">{issues.filter((i) => i.status === "open").length}</strong></span>
        <span>진행중 <strong className="text-blue-600">{issues.filter((i) => i.status === "in_progress").length}</strong></span>
        <span>해결 <strong className="text-green-600">{issues.filter((i) => i.status === "resolved").length}</strong></span>
      </div>

      <IssueTable
        issues={filtered}
        isLoading={isLoading}
        filterValue={search}
        onEdit={openEdit}
        onDelete={setDeleteTarget}
        onDetail={setDetailTarget}
      />

      {/* Issue Modal */}
      <IssueModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initial={editTarget}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title="이슈 삭제"
        description={`"${deleteTarget?.title}" 이슈를 삭제하시겠습니까?`}
        onConfirm={async () => {
          if (deleteTarget) await deleteIssue.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      {/* Issue Detail Panel */}
      {detailTarget && (
        <IssueDetail
          issue={detailTarget}
          onClose={() => setDetailTarget(null)}
        />
      )}
    </div>
  );
}
