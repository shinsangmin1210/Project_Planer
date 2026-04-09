import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { SingleGantt } from "@/components/timeline/SingleGantt";
import { PortfolioGantt } from "@/components/timeline/PortfolioGantt";
import { useProjectTimeline, usePortfolioTimeline } from "@/hooks/queries/useTimeline";
import { useModeStore } from "@/store/modeStore";

function SingleTimelineView() {
  const { activeProjectId, activeProjectName } = useModeStore();
  const { data: milestones = [], isLoading } = useProjectTimeline(activeProjectId);

  if (!activeProjectId) {
    return <EmptyState message="설정에서 프로젝트를 선택하세요" className="py-20" />;
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 h-64 animate-pulse" />
    );
  }

  if (milestones.length === 0) {
    return <EmptyState message="타임라인 데이터가 없습니다" className="py-20" />;
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-3">
        프로젝트: <strong className="text-gray-800">{activeProjectName}</strong>
        &nbsp;·&nbsp;마일스톤 {milestones.length}개
        &nbsp;·&nbsp;일정 {milestones.reduce((sum, m) => sum + m.tasks.length, 0)}개
      </p>
      <SingleGantt milestones={milestones} />
    </div>
  );
}

function PortfolioTimelineView() {
  const { data: projects = [], isLoading } = usePortfolioTimeline();

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 h-64 animate-pulse" />
    );
  }

  if (projects.length === 0) {
    return <EmptyState message="타임라인 데이터가 없습니다" className="py-20" />;
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-3">
        전체 프로젝트 <strong className="text-gray-800">{projects.length}개</strong>
      </p>
      <PortfolioGantt projects={projects} />
    </div>
  );
}

export default function TimelinePage() {
  const { mode } = useModeStore();

  return (
    <div>
      <PageHeader
        title="타임라인"
        subtitle={
          mode === "single"
            ? "마일스톤 및 일정 진행 현황 간트차트"
            : "전체 프로젝트 일정 현황"
        }
      />
      {mode === "single" ? <SingleTimelineView /> : <PortfolioTimelineView />}
    </div>
  );
}
