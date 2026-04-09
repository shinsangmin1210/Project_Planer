import { useQuery } from "@tanstack/react-query";
import { getProjectTimeline, getPortfolioTimeline } from "@/api/timeline";

export function useProjectTimeline(projectId: number | null) {
  return useQuery({
    queryKey: ["timeline", "project", projectId],
    queryFn: () => getProjectTimeline(projectId!),
    enabled: !!projectId,
  });
}

export function usePortfolioTimeline() {
  return useQuery({
    queryKey: ["timeline", "portfolio"],
    queryFn: getPortfolioTimeline,
  });
}
