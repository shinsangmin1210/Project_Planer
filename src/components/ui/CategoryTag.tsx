import { cn } from "@/lib/utils";
import type { ScheduleCategory } from "@/types/mode.types";

const CATEGORY_MAP: Record<ScheduleCategory, { label: string; className: string }> = {
  dev:    { label: "개발",  className: "bg-blue-100 text-blue-700" },
  plan:   { label: "기획",  className: "bg-orange-100 text-orange-700" },
  qa:     { label: "QA",   className: "bg-green-100 text-green-700" },
  design: { label: "디자인", className: "bg-violet-100 text-violet-700" },
  infra:  { label: "인프라", className: "bg-gray-100 text-gray-600" },
  doc:    { label: "문서",  className: "bg-red-100 text-red-700" },
};

interface Props {
  category: ScheduleCategory;
  className?: string;
}

export function CategoryTag({ category, className }: Props) {
  const config = CATEGORY_MAP[category] ?? { label: category, className: "bg-gray-100 text-gray-600" };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded text-xs font-medium", config.className, className)}>
      {config.label}
    </span>
  );
}
