import { useState } from "react";
import { ChevronDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { AvatarGroup } from "@/components/ui/AvatarGroup";
import { cn } from "@/lib/utils";
import type { Milestone } from "@/types/milestone.types";

interface Props {
  milestone: Milestone;
  onEdit: (milestone: Milestone) => void;
  onDelete: (milestone: Milestone) => void;
}

export function MilestoneCard({ milestone, onEdit, onDelete }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
      {/* 헤더 */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: milestone.color ?? "#3b82f6" }}
          />
          <span className="font-semibold text-gray-900 text-sm truncate">{milestone.name}</span>
          <StatusBadge status={milestone.status} />
        </div>

        {!milestone.isDefault && (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                <MoreHorizontal size={15} />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                className="bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[120px] z-50"
              >
                <DropdownMenu.Item
                  onClick={() => onEdit(milestone)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  <Pencil size={13} /> 편집
                </DropdownMenu.Item>
                <DropdownMenu.Item
                  onClick={() => onDelete(milestone)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={13} /> 삭제
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </div>

      {/* 기간 */}
      {milestone.startDate && milestone.dueDate && (
        <p className="text-xs text-gray-400">
          {milestone.startDate} ~ {milestone.dueDate}
        </p>
      )}

      {/* 진행률 */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>진행률</span>
          <span className="font-medium text-gray-700">{milestone.progress}%</span>
        </div>
        <ProgressBar value={milestone.progress} />
      </div>

      {/* 통계 + 팀 */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          일정 {milestone.taskStats.done}/{milestone.taskStats.total} 완료
        </span>
        {milestone.team.length > 0 && <AvatarGroup names={milestone.team} max={3} />}
      </div>

      {/* 인라인 펼치기 */}
      {milestone.recentTasks.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronDown
              size={12}
              className={cn("transition-transform", isExpanded && "rotate-180")}
            />
            일정 미리보기
          </button>

          {isExpanded && (
            <div className="border-t border-gray-100 pt-3 space-y-2">
              {milestone.recentTasks.slice(0, 3).map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-2">
                  <span className="text-xs text-gray-700 truncate">{task.title}</span>
                  <StatusBadge status={task.status} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
