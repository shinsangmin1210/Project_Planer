import { Navigate } from "react-router-dom";
import { useModeStore } from "@/store/modeStore";
import { useProjects } from "@/hooks/queries/useProjects";
import { ProjectCard } from "@/components/project/ProjectCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ProjectsPage() {
  const { mode } = useModeStore();
  if (mode !== "portfolio") return <Navigate to="/dashboard" replace />;

  const { data: projects = [], isLoading } = useProjects();

  return (
    <div>
      <PageHeader title="프로젝트" subtitle="전체 프로젝트 현황" />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 h-52 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <EmptyState message="등록된 프로젝트가 없습니다" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
