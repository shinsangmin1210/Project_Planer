import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useModeStore } from "@/store/modeStore";
import { MENU_CONFIG } from "@/constants/menuConfig";
import { useProjects } from "@/hooks/queries/useProjects";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const { mode, activeProjectId, setMode } = useModeStore();
  const sections = MENU_CONFIG[mode];
  const { data: projects } = useProjects({ enabled: mode === "single" });

  function handleProjectChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const id = Number(e.target.value);
    const project = projects?.find((p) => p.id === id);
    if (project) setMode("single", project.id, project.name);
  }

  return (
    <aside className="w-60 shrink-0 bg-gray-950 text-gray-300 flex flex-col h-full">
      {/* 로고 / 프로젝트명 */}
      <div className="px-5 py-4 border-b border-gray-800 space-y-2">
        <span className="text-white font-bold text-base leading-tight block">
          Project Planer
        </span>

        <AnimatePresence>
          {mode === "single" && (
            <motion.div
              key="project-switcher"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="relative">
                <select
                  value={activeProjectId ?? ""}
                  onChange={handleProjectChange}
                  className="w-full appearance-none bg-gray-800 text-violet-300 text-xs rounded-md px-2.5 py-1.5 pr-7 focus:outline-none focus:ring-1 focus:ring-violet-500 cursor-pointer"
                >
                  {projects?.map((p) => (
                    <option key={p.id} value={p.id} className="text-gray-900">
                      {p.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={12}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 메뉴 */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 8 }}
            transition={{ duration: 0.15 }}
          >
            {sections.map((section) => (
              <div key={section.sectionLabel} className="mb-4">
                <p className="text-gray-500 text-[10px] font-semibold uppercase tracking-widest px-2 mb-1">
                  {section.sectionLabel}
                </p>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.key}
                      to={item.path}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-2.5 px-2 py-2 rounded-md text-sm transition-colors",
                          isActive
                            ? "bg-gray-800 text-white"
                            : "hover:bg-gray-800/60 hover:text-white",
                        )
                      }
                    >
                      <Icon size={16} />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </nav>
    </aside>
  );
}
