import { useNavigate } from "react-router-dom";
import { useModeStore } from "@/store/modeStore";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PriorityChip } from "@/components/ui/PriorityChip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { Project } from "@/types/projects.types";

const STATUS_COLOR: Record<string, string> = {
  active:   "bg-blue-500",
  review:   "bg-yellow-500",
  critical: "bg-red-500",
  hold:     "bg-gray-400",
  done:     "bg-green-500",
};

interface Props {
  project: Project;
}

export function ProjectCard({ project }: Props) {
  const navigate = useNavigate();
  const { setMode } = useModeStore();

  function handleFocus() {
    setMode("single", project.id, project.name);
    navigate("/dashboard");
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
      {/* 헤더 */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_COLOR[project.status] ?? "bg-gray-400"}`} />
          <h3 className="font-semibold text-gray-900 text-sm truncate">{project.name}</h3>
        </div>
        <PriorityChip priority={project.priority} />
      </div>

      {/* 상태 배지 + PM */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <StatusBadge status={project.status} />
        {project.pm && <span>PM: {project.pm}</span>}
      </div>

      {/* 진행률 */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1.5">
          <span>진행률</span>
          <span className="font-medium text-gray-700">{project.progress}%</span>
        </div>
        <ProgressBar value={project.progress} color={STATUS_COLOR[project.status]} />
      </div>

      {/* 통계 */}
      <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-3">
        <span>마일스톤 {project.milestoneCount}개</span>
        <span>태스크 {project.taskStats.done}/{project.taskStats.total}</span>
      </div>

      {/* 집중 관리 버튼 */}
      <button
        type="button"
        onClick={handleFocus}
        className="w-full text-xs font-medium text-violet-600 border border-violet-200 rounded-lg py-1.5 hover:bg-violet-50 transition-colors"
      >
        집중 관리
      </button>
    </div>
  );
}
