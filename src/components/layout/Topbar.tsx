import { Moon, Sun } from "lucide-react";
import { useModeStore } from "@/store/modeStore";
import { useThemeStore } from "@/store/themeStore";
import { cn } from "@/lib/utils";

export default function Topbar() {
  const { mode, activeProjectName } = useModeStore();
  const { theme, toggleTheme } = useThemeStore();

  return (
    <header className="h-14 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center px-6 gap-3 shrink-0">
      <div className="flex-1" />

      {/* 모드 배지 */}
      <span
        className={cn(
          "text-xs font-medium px-2.5 py-1 rounded-full",
          mode === "portfolio"
            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400"
            : "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-400"
        )}
      >
        {mode === "portfolio" ? "포트폴리오" : `단일 — ${activeProjectName ?? ""}`}
      </span>

      {/* 테마 토글 */}
      <button
        onClick={toggleTheme}
        className="p-2 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-gray-800 transition-colors"
        aria-label="테마 변경"
      >
        {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
      </button>
    </header>
  );
}
