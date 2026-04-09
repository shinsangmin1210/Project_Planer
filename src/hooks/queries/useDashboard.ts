import { useQuery } from "@tanstack/react-query";
import { getPortfolioSummary, getProjectSummary } from "@/api/dashboard";

export function usePortfolioSummary() {
  return useQuery({
    queryKey: ["dashboard", "portfolio"],
    queryFn: getPortfolioSummary,
  });
}

export function useProjectSummary(projectId: number, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["dashboard", "project", projectId],
    queryFn: () => getProjectSummary(projectId),
    enabled: (options?.enabled ?? true) && !!projectId,
  });
}
