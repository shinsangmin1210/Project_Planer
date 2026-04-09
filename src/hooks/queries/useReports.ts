import { useQuery } from "@tanstack/react-query";
import { getPortfolioReport, getSingleProjectReport } from "@/api/reports";

export function usePortfolioReport() {
  return useQuery({
    queryKey: ["reports", "portfolio"],
    queryFn: getPortfolioReport,
  });
}

export function useSingleProjectReport(projectId: number | null) {
  return useQuery({
    queryKey: ["reports", "project", projectId],
    queryFn: () => getSingleProjectReport(projectId!),
    enabled: !!projectId,
  });
}
