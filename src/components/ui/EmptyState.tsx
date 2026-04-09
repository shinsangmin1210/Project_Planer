import { cn } from "@/lib/utils";

interface Props {
  message?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ message = "데이터가 없습니다", action, className }: Props) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 text-center", className)}>
      <p className="text-gray-400 text-sm">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
