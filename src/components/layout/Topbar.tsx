import { useModeStore } from "@/store/modeStore";
import { cn } from "@/lib/utils";

export default function Topbar() {
  const { mode, activeProjectName } = useModeStore();

  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center px-6 gap-3 shrink-0">
      <div className="flex-1" />

      {/* 모드 배지 */}
      <span
        className={cn(
          "text-xs font-medium px-2.5 py-1 rounded-full",
          mode === "portfolio"
            ? "bg-blue-100 text-blue-700"
            : "bg-violet-100 text-violet-700"
        )}
      >
        {mode === "portfolio" ? "포트폴리오" : `단일 — ${activeProjectName ?? ""}`}
      </span>
    </header>
  );
}
