import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutGrid, FolderOpen, ChevronDown } from "lucide-react";
import { useModeStore, type SystemMode } from "@/store/modeStore";
import { useProjects } from "@/hooks/queries/useProjects";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { mode, activeProjectId, setMode, resetMode } = useModeStore();
  const navigate = useNavigate();

  const [selectedMode, setSelectedMode] = useState<SystemMode>(mode);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(activeProjectId);

  const { data: projects } = useProjects();

  const canSave =
    selectedMode === "portfolio" ||
    (selectedMode === "single" && selectedProjectId !== null);

  function handleSave() {
    if (selectedMode === "portfolio") {
      resetMode();
    } else if (selectedProjectId) {
      const project = projects?.find((p) => p.id === selectedProjectId);
      setMode("single", selectedProjectId, project?.name);
    }
    navigate("/dashboard");
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-lg font-semibold text-gray-900 mb-1">설정</h1>
      <p className="text-sm text-gray-500 mb-8">관리 모드를 선택하세요.</p>

      {/* 모드 선택 카드 */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* 포트폴리오 모드 */}
        <button
          type="button"
          onClick={() => setSelectedMode("portfolio")}
          className={cn(
            "rounded-xl border-2 p-5 text-left transition-all",
            selectedMode === "portfolio"
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 bg-white hover:border-gray-300"
          )}
        >
          <div className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center mb-3",
            selectedMode === "portfolio" ? "bg-blue-500" : "bg-gray-100"
          )}>
            <LayoutGrid size={20} className={selectedMode === "portfolio" ? "text-white" : "text-gray-500"} />
          </div>
          <p className="font-semibold text-gray-900">포트폴리오 모드</p>
          <p className="text-xs text-gray-500 mt-1">여러 프로젝트를 한 눈에 관리</p>
          {selectedMode === "portfolio" && (
            <span className="inline-block mt-2 text-xs font-medium text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              선택됨
            </span>
          )}
        </button>

        {/* 단일 프로젝트 모드 */}
        <button
          type="button"
          onClick={() => setSelectedMode("single")}
          className={cn(
            "rounded-xl border-2 p-5 text-left transition-all",
            selectedMode === "single"
              ? "border-violet-500 bg-violet-50"
              : "border-gray-200 bg-white hover:border-gray-300"
          )}
        >
          <div className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center mb-3",
            selectedMode === "single" ? "bg-violet-500" : "bg-gray-100"
          )}>
            <FolderOpen size={20} className={selectedMode === "single" ? "text-white" : "text-gray-500"} />
          </div>
          <p className="font-semibold text-gray-900">단일 프로젝트 모드</p>
          <p className="text-xs text-gray-500 mt-1">하나의 프로젝트에 집중 관리</p>
          {selectedMode === "single" && (
            <span className="inline-block mt-2 text-xs font-medium text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full">
              선택됨
            </span>
          )}
        </button>
      </div>

      {/* 단일 모드: 프로젝트 선택 */}
      {selectedMode === "single" && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            프로젝트 선택
          </label>
          <div className="relative">
            <select
              value={selectedProjectId ?? ""}
              onChange={(e) => setSelectedProjectId(Number(e.target.value) || null)}
              className="w-full appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            >
              <option value="">프로젝트를 선택하세요</option>
              {projects?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={!canSave}
        className="px-6 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
      >
        저장
      </button>
    </div>
  );
}
