import { cn } from "@/lib/utils";

interface MilestoneRow {
  id: number;
  name: string;
  status: string;
  progress: number;
}

interface Props {
  milestones: MilestoneRow[];
}

const STATUS_STYLE: Record<string, { label: string; bar: string; badge: string }> = {
  DONE:     { label: "완료",   bar: "bg-green-500",  badge: "bg-green-100 text-green-700" },
  ACTIVE:   { label: "진행중", bar: "bg-blue-500",   badge: "bg-blue-100 text-blue-700" },
  UPCOMING: { label: "예정",   bar: "bg-gray-300",   badge: "bg-gray-100 text-gray-600" },
  DELAYED:  { label: "지연",   bar: "bg-red-500",    badge: "bg-red-100 text-red-700" },
};

export default function MilestoneProgressPanel({ milestones }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">마일스톤 현황</h3>
      <div className="space-y-4">
        {milestones.map((ms) => {
          const style = STATUS_STYLE[ms.status] ?? STATUS_STYLE.UPCOMING;
          return (
            <div key={ms.id}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm text-gray-700 truncate">{ms.name}</span>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", style.badge)}>
                    {style.label}
                  </span>
                  <span className="text-xs text-gray-400 w-8 text-right">{ms.progress}%</span>
                </div>
              </div>
              <div className="bg-gray-100 rounded-full h-1.5">
                <div
                  className={cn("h-1.5 rounded-full transition-all", style.bar)}
                  style={{ width: `${ms.progress}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
