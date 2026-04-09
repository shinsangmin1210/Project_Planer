import { cn } from "@/lib/utils";

interface Props {
  value: number;
  className?: string;
  color?: string;
}

export function ProgressBar({ value, className, color = "bg-blue-500" }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("bg-gray-100 rounded-full h-1.5 overflow-hidden", className)}>
      <div
        className={cn("h-full rounded-full transition-all", color)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
