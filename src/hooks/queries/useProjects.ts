import { useQuery } from "@tanstack/react-query";
import { getProjects } from "@/api/projects";

export function useProjects(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
    enabled: options?.enabled ?? true,
  });
}
