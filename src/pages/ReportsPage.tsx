import * as Tabs from "@radix-ui/react-tabs";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend, ResponsiveContainer,
} from "recharts";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { usePortfolioReport } from "@/hooks/queries/useReports";
import { useSingleProjectReport } from "@/hooks/queries/useReports";
import { useModeStore } from "@/store/modeStore";
import { cn } from "@/lib/utils";
import type { MilestoneStat } from "@/api/reports";

// ────────────────────────────────────────────────────────────
// 공통 컴포넌트
// ────────────────────────────────────────────────────────────
function SectionCard({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-white rounded-xl border border-gray-200 p-5", className)}>
      <h3 className="text-sm font-semibold text-gray-800 mb-4">{title}</h3>
      {children}
    </div>
  );
}

function KpiCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 px-5 py-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function Skeleton({ className }: { className?: string }) {
  return <div className={cn("bg-gray-100 rounded-xl animate-pulse", className)} />;
}

// ────────────────────────────────────────────────────────────
// 포트폴리오 모드 탭 콘텐츠
// ────────────────────────────────────────────────────────────
function PortfolioStatusTab() {
  const { data, isLoading } = usePortfolioReport();

  if (isLoading) return <Skeleton className="h-80" />;
  if (!data) return <EmptyState message="데이터가 없습니다" />;

  return (
    <div className="space-y-5">
      {/* KPI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <KpiCard label="전체 진행률" value={`${data.overallProgress}%`} />
        <KpiCard label="전체 태스크" value={data.totalTasks} />
        <KpiCard label="프로젝트 수" value={data.projectStatusList.length} />
      </div>

      {/* 프로젝트 현황 테이블 */}
      <SectionCard title="프로젝트 현황">
        <div className="space-y-3">
          {data.projectStatusList.map((p) => (
            <div key={p.id} className="flex items-center gap-3">
              <div className="w-36 shrink-0">
                <p className="text-xs font-medium text-gray-800 truncate">{p.name}</p>
              </div>
              <StatusBadge status={p.status} className="shrink-0" />
              <div className="flex-1 flex items-center gap-2">
                <ProgressBar value={p.progress} className="flex-1" />
                <span className="text-xs text-gray-500 w-8 text-right">{p.progress}%</span>
              </div>
              <span className="text-xs text-gray-400 w-16 text-right shrink-0">
                {p.taskDone}/{p.taskTotal}
              </span>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 프로젝트 진행률 바차트 */}
      <SectionCard title="프로젝트별 진행률">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={data.projectStatusList.map((p) => ({ name: p.name.slice(0, 8), progress: p.progress }))}
            margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v) => [`${v}%`, "진행률"]} />
            <Bar dataKey="progress" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </SectionCard>
    </div>
  );
}

function PortfolioTaskTab() {
  const { data, isLoading } = usePortfolioReport();

  if (isLoading) return <Skeleton className="h-80" />;
  if (!data) return <EmptyState message="데이터가 없습니다" />;

  const total = data.taskStatusDistribution.reduce((s, d) => s + d.count, 0);

  return (
    <div className="space-y-5">
      {/* KPI */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {data.taskStatusDistribution.map((d) => (
          <KpiCard key={d.key} label={d.label} value={d.count} sub={`${Math.round((d.count / total) * 100)}%`} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 파이 차트 */}
        <SectionCard title="태스크 상태 분포">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data.taskStatusDistribution}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                dataKey="count"
                nameKey="label"
                paddingAngle={2}
              >
                {data.taskStatusDistribution.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v, name) => [v, name]} />
              <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* 바 차트 */}
        <SectionCard title="태스크 수 상태별">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={data.taskStatusDistribution.map((d) => ({ name: d.label, count: d.count, fill: d.color }))}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                {data.taskStatusDistribution.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 단일 프로젝트 모드 탭 콘텐츠
// ────────────────────────────────────────────────────────────
function ScheduleStatusTab({ projectId }: { projectId: number }) {
  const { data, isLoading } = useSingleProjectReport(projectId);

  if (isLoading) return <Skeleton className="h-80" />;
  if (!data) return <EmptyState message="데이터가 없습니다" />;

  return (
    <div className="space-y-5">
      {/* KPI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <KpiCard label="전체 일정 진행률" value={`${data.overallScheduleProgress}%`} />
        <KpiCard label="전체 일정 수" value={data.totalSchedules} />
        <KpiCard label="마일스톤 수" value={data.milestoneStats.length} />
      </div>

      {/* 마일스톤별 일정 현황 */}
      <SectionCard title="마일스톤별 일정 현황">
        <div className="space-y-4">
          {data.milestoneStats.map((ms: MilestoneStat) => (
            <div key={ms.milestoneId}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ms.color }} />
                  <span className="text-xs font-medium text-gray-800">{ms.name}</span>
                  <StatusBadge status={ms.status} />
                </div>
                <span className="text-xs text-gray-500">
                  {ms.taskDone} / {ms.taskTotal}건
                </span>
              </div>
              <ProgressBar value={ms.progress} />
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 마일스톤별 완료/잔여 스택 바차트 */}
      <SectionCard title="마일스톤별 일정 완료 현황">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={data.milestoneStats.map((ms: MilestoneStat) => ({
              name: ms.name.length > 6 ? ms.name.slice(0, 6) + "…" : ms.name,
              완료: ms.taskDone,
              미완료: ms.taskTotal - ms.taskDone,
            }))}
            margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="완료" stackId="a" fill="#22c55e" radius={[0, 0, 0, 0]} maxBarSize={48} />
            <Bar dataKey="미완료" stackId="a" fill="#e5e7eb" radius={[4, 4, 0, 0]} maxBarSize={48} />
          </BarChart>
        </ResponsiveContainer>
      </SectionCard>
    </div>
  );
}

function MilestoneAnalysisTab({ projectId }: { projectId: number }) {
  const { data, isLoading } = useSingleProjectReport(projectId);

  if (isLoading) return <Skeleton className="h-80" />;
  if (!data) return <EmptyState message="데이터가 없습니다" />;

  const catTotal = data.categoryDistribution.reduce((s, d) => s + d.count, 0);

  return (
    <div className="space-y-5">
      {/* 마일스톤 × 일정 완료율 테이블 */}
      <SectionCard title="마일스톤 분석">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 pb-2 pr-4">마일스톤</th>
                <th className="text-center text-xs font-semibold text-gray-500 pb-2 px-2">상태</th>
                <th className="text-right text-xs font-semibold text-gray-500 pb-2 px-2">완료</th>
                <th className="text-right text-xs font-semibold text-gray-500 pb-2 px-2">전체</th>
                <th className="text-left text-xs font-semibold text-gray-500 pb-2 pl-4 w-40">완료율</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.milestoneStats.map((ms: MilestoneStat) => (
                <tr key={ms.milestoneId} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ms.color }} />
                      <span className="text-xs text-gray-800 font-medium">{ms.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    <StatusBadge status={ms.status} />
                  </td>
                  <td className="py-2.5 px-2 text-right text-xs text-gray-700 font-medium">{ms.taskDone}</td>
                  <td className="py-2.5 px-2 text-right text-xs text-gray-400">{ms.taskTotal}</td>
                  <td className="py-2.5 pl-4">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={ms.progress} className="flex-1" />
                      <span className="text-xs text-gray-500 w-8 text-right">{ms.progress}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 카테고리별 분포 파이 차트 */}
        <SectionCard title="카테고리별 일정 분포">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data.categoryDistribution}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                dataKey="count"
                nameKey="label"
                paddingAngle={2}
              >
                {data.categoryDistribution.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [`${v}건 (${Math.round((Number(v) / catTotal) * 100)}%)`, ""]} />
              <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </SectionCard>

        {/* 우선순위 분포 바 차트 */}
        <SectionCard title="우선순위별 일정 분포">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={data.priorityDistribution.map((d) => ({ name: d.label, count: d.count }))}
              margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                {data.priorityDistribution.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// 탭 래퍼
// ────────────────────────────────────────────────────────────
const tabTriggerCls = cn(
  "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
  "data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm",
  "data-[state=inactive]:text-gray-500 data-[state=inactive]:hover:text-gray-700",
);

function PortfolioReports() {
  return (
    <Tabs.Root defaultValue="status">
      <div className="bg-gray-100 rounded-xl p-1 inline-flex mb-5">
        <Tabs.List className="flex gap-1">
          <Tabs.Trigger value="status" className={tabTriggerCls}>프로젝트 현황</Tabs.Trigger>
          <Tabs.Trigger value="task"   className={tabTriggerCls}>태스크 분석</Tabs.Trigger>
        </Tabs.List>
      </div>
      <Tabs.Content value="status"><PortfolioStatusTab /></Tabs.Content>
      <Tabs.Content value="task"><PortfolioTaskTab /></Tabs.Content>
    </Tabs.Root>
  );
}

function SingleReports({ projectId }: { projectId: number }) {
  return (
    <Tabs.Root defaultValue="schedule">
      <div className="bg-gray-100 rounded-xl p-1 inline-flex mb-5">
        <Tabs.List className="flex gap-1">
          <Tabs.Trigger value="schedule"  className={tabTriggerCls}>일정 현황</Tabs.Trigger>
          <Tabs.Trigger value="milestone" className={tabTriggerCls}>마일스톤 분석</Tabs.Trigger>
        </Tabs.List>
      </div>
      <Tabs.Content value="schedule"><ScheduleStatusTab projectId={projectId} /></Tabs.Content>
      <Tabs.Content value="milestone"><MilestoneAnalysisTab projectId={projectId} /></Tabs.Content>
    </Tabs.Root>
  );
}

// ────────────────────────────────────────────────────────────
// 페이지
// ────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const { mode, activeProjectId, activeProjectName } = useModeStore();

  return (
    <div>
      <PageHeader
        title="보고서"
        subtitle={
          mode === "single" && activeProjectName
            ? `${activeProjectName} · 마일스톤 및 일정 분석`
            : "전체 프로젝트 현황 및 태스크 분석"
        }
      />
      {mode === "single" && activeProjectId
        ? <SingleReports projectId={activeProjectId} />
        : <PortfolioReports />}
    </div>
  );
}
