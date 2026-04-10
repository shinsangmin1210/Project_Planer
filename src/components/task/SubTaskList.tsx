import { useState } from "react";
import { Plus, Trash2, CheckSquare2, Square } from "lucide-react";
import type { SubTask } from "@/types/task.types";

interface Props {
  subTasks: SubTask[];
  onChange: (subTasks: SubTask[]) => void;
}

export function SubTaskList({ subTasks, onChange }: Props) {
  const [input, setInput] = useState("");

  const doneCount = subTasks.filter((s) => s.isDone).length;

  function handleAdd() {
    const title = input.trim();
    if (!title) return;
    onChange([...subTasks, { id: Date.now(), title, isDone: false }]);
    setInput("");
  }

  function handleToggle(id: number) {
    onChange(subTasks.map((s) => (s.id === id ? { ...s, isDone: !s.isDone } : s)));
  }

  function handleDelete(id: number) {
    onChange(subTasks.filter((s) => s.id !== id));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">서브태스크</span>
        {subTasks.length > 0 && (
          <span className="text-xs text-gray-400">
            {doneCount}/{subTasks.length} 완료
          </span>
        )}
      </div>

      {subTasks.length > 0 && (
        <ul className="space-y-1">
          {subTasks.map((sub) => (
            <li key={sub.id} className="flex items-center gap-2 group">
              <button
                type="button"
                onClick={() => handleToggle(sub.id)}
                className="flex-shrink-0 text-gray-400 hover:text-blue-500 transition-colors"
              >
                {sub.isDone
                  ? <CheckSquare2 size={16} className="text-blue-500" />
                  : <Square size={16} />}
              </button>
              <span
                className={`flex-1 text-sm truncate ${
                  sub.isDone ? "line-through text-gray-400" : "text-gray-700"
                }`}
              >
                {sub.title}
              </span>
              <button
                type="button"
                onClick={() => handleDelete(sub.id)}
                className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-300 hover:text-red-400 transition-all"
              >
                <Trash2 size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="서브태스크 추가..."
          className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!input.trim()}
          className="p-1.5 text-gray-400 hover:text-blue-500 disabled:opacity-30 transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
