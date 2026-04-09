import { MoreHorizontal, Pencil, Trash2, Calendar, Target } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";
import type { Sprint, SprintStatus } from "@/types/sprint.types";

const STATUS_CONFIG: Record<SprintStatus, { label: string; className: string; barColor: string }> = {
  active:    { label: "진행중", className: "bg-blue-100 text-blue-700",   barColor: "bg-blue-500" },
  planning:  { label: "계획",   className: "bg-gray-100 text-gray-600",   barColor: "bg-gray-400" },
  completed: { label: "완료",   className: "bg-green-100 text-green-700", barColor: "bg-green-500" },
};

interface Props {
  sprint: Sprint;
  projectName?: string;
  onEdit: (sprint: Sprint) => void;
  onDelete: (sprint: Sprint) => void;
}

export function SprintCard({ sprint, projectName, onEdit, onDelete }: Props) {
  const cfg = STATUS_CONFIG[sprint.status] ?? STATUS_CONFIG.planning;
  const progress = sprint.taskStats.total > 0
    ? Math.round((sprint.taskStats.done / sprint.taskStats.total) * 100)
    : 0;
  const isActive = sprint.status === "active";

  return (
    <div className={cn(
      "bg-white rounded-xl border p-5 flex flex-col gap-3 transition-shadow",
      isActive ? "border-blue-200 shadow-md shadow-blue-50" : "border-gray-200 hover:shadow-sm",
    )}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", cfg.className)}>
              {cfg.label}
            </span>
            {isActive && (
              <span className="flex items-center gap-1 text-xs text-blue-500 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                현재 스프린트
              </span>
            )}
            {projectName && (
              <span className="text-xs text-gray-400">{projectName}</span>
            )}
          </div>
          <h3 className="font-semibold text-gray-900 text-sm">{sprint.name}</h3>
        </div>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="p-1 text-gray-400 hover:text-gray-600 rounded flex-shrink-0">
              <MoreHorizontal size={14} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              className="bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[100px] z-50"
            >
              <DropdownMenu.Item
                onClick={() => onEdit(sprint)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Pencil size={12} /> 편집
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onClick={() => onDelete(sprint)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={12} /> 삭제
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>

      {/* Goal */}
      {sprint.goal && (
        <div className="flex items-start gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
          <Target size={12} className="mt-0.5 flex-shrink-0 text-gray-400" />
          <span>{sprint.goal}</span>
        </div>
      )}

      {/* Dates */}
      <div className="flex items-center gap-1.5 text-xs text-gray-400">
        <Calendar size={11} />
        <span>{sprint.startDate}</span>
        <span>—</span>
        <span>{sprint.endDate}</span>
      </div>

      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>태스크 진행률</span>
          <span className="font-medium text-gray-700">
            {sprint.taskStats.done} / {sprint.taskStats.total}건 ({progress}%)
          </span>
        </div>
        <ProgressBar value={progress} className={cn(sprint.status !== "active" && "opacity-60")} />
      </div>
    </div>
  );
}
