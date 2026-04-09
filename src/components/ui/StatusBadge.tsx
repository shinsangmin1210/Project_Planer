import { cn } from "@/lib/utils";

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  // MilestoneStatus
  DONE:        { label: "완료",   className: "bg-green-100 text-green-700" },
  ACTIVE:      { label: "진행중", className: "bg-blue-100 text-blue-700" },
  UPCOMING:    { label: "예정",   className: "bg-gray-100 text-gray-600" },
  DELAYED:     { label: "지연",   className: "bg-red-100 text-red-700" },
  // TaskStatus
  todo:        { label: "할 일",  className: "bg-gray-100 text-gray-600" },
  in_progress: { label: "진행중", className: "bg-blue-100 text-blue-700" },
  review:      { label: "검토",   className: "bg-yellow-100 text-yellow-700" },
  done:        { label: "완료",   className: "bg-green-100 text-green-700" },
  hold:        { label: "보류",   className: "bg-orange-100 text-orange-700" },
  // IssueStatus
  open:        { label: "오픈",   className: "bg-red-100 text-red-700" },
  resolved:    { label: "해결",   className: "bg-green-100 text-green-700" },
  closed:      { label: "종료",   className: "bg-gray-100 text-gray-500" },
};

interface Props {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  const config = STATUS_MAP[status] ?? { label: status, className: "bg-gray-100 text-gray-600" };
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", config.className, className)}>
      {config.label}
    </span>
  );
}
