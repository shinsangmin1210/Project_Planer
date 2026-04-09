import { useModeStore } from "@/store/modeStore";
import PortfolioKPI from "@/components/dashboard/PortfolioKPI";
import SingleProjectKPI from "@/components/dashboard/SingleProjectKPI";
import ProjectBanner from "@/components/dashboard/ProjectBanner";
import MilestoneProgressPanel from "@/components/dashboard/MilestoneProgressPanel";
import { useProjectSummary } from "@/hooks/queries/useDashboard";

function SingleDashboard({ projectId }: { projectId: number }) {
  const { data } = useProjectSummary(projectId);
  return (
    <div>
      <ProjectBanner projectId={projectId} />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <SingleProjectKPI projectId={projectId} />
        </div>
        <div>
          {data && <MilestoneProgressPanel milestones={data.milestoneProgress} />}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { mode, activeProjectId } = useModeStore();

  if (mode === "single" && activeProjectId) {
    return <SingleDashboard projectId={activeProjectId} />;
  }

  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-6">대시보드</h1>
      <PortfolioKPI />
    </div>
  );
}
