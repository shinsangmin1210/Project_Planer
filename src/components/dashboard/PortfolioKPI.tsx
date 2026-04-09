import { Folder, CheckSquare, AlertTriangle, Users } from "lucide-react";
import { usePortfolioSummary } from "@/hooks/queries/useDashboard";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
}

function KpiCard({ label, value, icon: Icon, color }: KpiCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
      <div className={cn("p-3 rounded-lg", color)}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

export default function PortfolioKPI() {
  const { data, isLoading } = usePortfolioSummary();

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 h-24 animate-pulse" />
        ))}
      </div>
    );
  }

  const { kpi } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="총 프로젝트" value={kpi.totalProjects} icon={Folder} color="bg-blue-500" />
        <KpiCard label="완료된 태스크" value={kpi.completedTasks} icon={CheckSquare} color="bg-green-500" />
        <KpiCard label="지연 이슈" value={kpi.delayedIssues} icon={AlertTriangle} color="bg-orange-500" />
        <KpiCard label="팀원 수" value={kpi.teamMembers} icon={Users} color="bg-violet-500" />
      </div>

      {/* 활성 프로젝트 목록 */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">진행 중인 프로젝트</h3>
        <div className="space-y-3">
          {data.activeProjects.map((p) => (
            <div key={p.id} className="flex items-center gap-3">
              <span className="text-sm text-gray-700 w-44 truncate">{p.name}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${p.progress}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 w-8 text-right">{p.progress}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* 최근 활동 */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">최근 활동</h3>
        <ul className="space-y-2">
          {data.recentActivities.map((a, i) => (
            <li key={i} className="text-sm text-gray-600 flex gap-2">
              <span className="text-gray-300 shrink-0">•</span>
              {a.message}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
