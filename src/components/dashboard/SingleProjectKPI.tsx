import { Flag, CheckSquare, Clock, ClipboardList } from "lucide-react";
import { useProjectSummary } from "@/hooks/queries/useDashboard";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  sub?: string;
}

function KpiCard({ label, value, icon: Icon, color, sub }: KpiCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex items-center gap-4">
      <div className={cn("p-3 rounded-lg", color)}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
        {sub && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

interface Props {
  projectId: number;
}

export default function SingleProjectKPI({ projectId }: Props) {
  const { data, isLoading } = useProjectSummary(projectId);

  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 h-24 animate-pulse" />
        ))}
      </div>
    );
  }

  const { kpi, thisWeekTasks, recentActivities } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard label="총 마일스톤" value={kpi.totalMilestones} icon={Flag} color="bg-blue-500" />
        <KpiCard label="이번 주 완료" value={kpi.completedThisWeek} icon={CheckSquare} color="bg-green-500" />
        <KpiCard
          label="마감 임박"
          value={kpi.nearDeadline}
          icon={Clock}
          color="bg-orange-500"
          sub="D-3 이내"
        />
        <KpiCard label="내 담당 일정" value={kpi.myTasks} icon={ClipboardList} color="bg-violet-500" />
      </div>

      {/* 이번 주 마감 일정 */}
      {thisWeekTasks.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">이번 주 마감 일정</h3>
          <ul className="space-y-2">
            {thisWeekTasks.map((t) => (
              <li key={t.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-700 dark:text-gray-300">{t.title}</span>
                <span className="text-gray-400 dark:text-gray-500 text-xs">{t.assignee} · {t.dueDate}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 최근 활동 */}
      {recentActivities.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">최근 활동</h3>
          <ul className="space-y-2">
            {recentActivities.map((a, i) => (
              <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex gap-2">
                <span className="text-gray-300 dark:text-gray-600 shrink-0">•</span>
                {a.message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
