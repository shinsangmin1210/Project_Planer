import { CalendarDays, User } from "lucide-react";
import { useProjectSummary } from "@/hooks/queries/useDashboard";

interface Props {
  projectId: number;
}

export default function ProjectBanner({ projectId }: Props) {
  const { data, isLoading } = useProjectSummary(projectId);

  if (isLoading || !data) {
    return <div className="h-28 bg-white rounded-xl border border-gray-200 animate-pulse mb-6" />;
  }

  return (
    <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-6 mb-6 text-white">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-gray-400 text-xs mb-1">현재 프로젝트</p>
          <h2 className="text-xl font-bold truncate">{data.projectName}</h2>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-300">
            <span className="flex items-center gap-1">
              <User size={13} />
              {data.pm}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays size={13} />
              {data.dueDate}
            </span>
          </div>
        </div>

        {/* 진행률 */}
        <div className="text-right shrink-0">
          <p className="text-3xl font-bold">{data.progress}%</p>
          <p className="text-gray-400 text-xs mt-0.5">전체 진행률</p>
        </div>
      </div>

      {/* 진행 바 */}
      <div className="mt-4 bg-gray-700 rounded-full h-1.5">
        <div
          className="bg-blue-400 h-1.5 rounded-full transition-all"
          style={{ width: `${data.progress}%` }}
        />
      </div>
    </div>
  );
}
