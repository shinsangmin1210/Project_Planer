import { useModeStore } from "@/store/modeStore";
import { useProjects } from "./queries/useProjects";
import { useMilestones } from "./queries/useMilestones";

export type FilterOption = { value: string; label: string };

export function useModeFilter(): { options: FilterOption[]; isLoading: boolean } {
  const { mode, activeProjectId } = useModeStore();

  const projectsQuery = useProjects({ enabled: mode === "portfolio" });
  const milestonesQuery = useMilestones(activeProjectId ?? 0, {
    enabled: mode === "single" && !!activeProjectId,
  });

  if (mode === "portfolio") {
    return {
      options: [
        { value: "all", label: "전체 프로젝트" },
        ...(projectsQuery.data?.map((p) => ({ value: String(p.id), label: p.name })) ?? []),
      ],
      isLoading: projectsQuery.isLoading,
    };
  }

  return {
    options: [
      { value: "all", label: "전체 마일스톤" },
      ...(milestonesQuery.data?.map((m) => ({ value: String(m.id), label: m.name })) ?? []),
    ],
    isLoading: milestonesQuery.isLoading,
  };
}
