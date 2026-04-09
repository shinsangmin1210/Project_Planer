import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { PriorityChip } from "@/components/ui/PriorityChip";
import { CategoryTag } from "@/components/ui/CategoryTag";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/task.types";

interface Props {
  task: Task;
  overlay?: boolean;
}

export function TaskCard({ task, overlay = false }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-white rounded-lg border p-3 select-none",
        isDragging && !overlay ? "opacity-40 shadow-none" : "shadow-sm",
        overlay ? "shadow-xl rotate-1 border-violet-200" : "border-gray-200 hover:border-gray-300",
        "transition-shadow",
      )}
    >
      {/* Drag handle + title */}
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 text-gray-300 hover:text-gray-500 cursor-grab active:cursor-grabbing flex-shrink-0 touch-none"
        >
          <GripVertical size={14} />
        </button>
        <p className="text-xs font-medium text-gray-800 leading-snug flex-1">{task.title}</p>
      </div>

      {/* Meta */}
      <div className="flex items-center flex-wrap gap-1.5 mt-2 ml-5">
        <PriorityChip priority={task.priority} />
        {task.category && <CategoryTag category={task.category} />}
        {task.assignee && (
          <span className="text-xs text-gray-400 ml-auto">{task.assignee}</span>
        )}
      </div>

      {/* Task key */}
      <p className="text-[10px] font-mono text-gray-300 mt-1.5 ml-5">{task.taskKey}</p>
    </div>
  );
}
