import { cn } from "@/lib/utils";
import type { Priority } from "@/types/mode.types";

const PRIORITY_MAP: Record<Priority, { label: string; className: string }> = {
  critical: { label: "긴급", className: "bg-red-100 text-red-700 border border-red-200" },
  high:     { label: "높음", className: "bg-orange-100 text-orange-700 border border-orange-200" },
  medium:   { label: "중간", className: "bg-yellow-100 text-yellow-700 border border-yellow-200" },
  low:      { label: "낮음", className: "bg-blue-100 text-blue-700 border border-blue-200" },
};

interface Props {
  priority: Priority;
  className?: string;
}

export function PriorityChip({ priority, className }: Props) {
  const config = PRIORITY_MAP[priority] ?? PRIORITY_MAP.low;
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-xs font-medium", config.className, className)}>
      {config.label}
    </span>
  );
}
