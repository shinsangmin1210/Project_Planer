import { useState } from "react";
import {
  DndContext, DragOverlay, closestCorners,
  PointerSensor, useSensor, useSensors,
  type DragStartEvent, type DragEndEvent,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { TaskCard } from "./TaskCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import type { Task } from "@/types/task.types";
import type { TaskStatus } from "@/types/mode.types";

interface Column {
  id: TaskStatus;
  label: string;
  headerColor: string;
  dotColor: string;
}

const COLUMNS: Column[] = [
  { id: "todo",        label: "할 일",  headerColor: "bg-gray-100 border-gray-200",   dotColor: "bg-gray-400" },
  { id: "in_progress", label: "진행중", headerColor: "bg-blue-50 border-blue-200",    dotColor: "bg-blue-500" },
  { id: "review",      label: "검토",   headerColor: "bg-yellow-50 border-yellow-200", dotColor: "bg-yellow-500" },
  { id: "done",        label: "완료",   headerColor: "bg-green-50 border-green-200",  dotColor: "bg-green-500" },
  { id: "hold",        label: "보류",   headerColor: "bg-orange-50 border-orange-200", dotColor: "bg-orange-400" },
];

// ────────────────────────────────────────────────────────────
// Column droppable
// ────────────────────────────────────────────────────────────
function KanbanColumn({
  column,
  tasks,
}: {
  column: Column;
  tasks: Task[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div className="flex flex-col w-56 shrink-0">
      {/* Header */}
      <div className={cn("flex items-center gap-2 px-3 py-2 rounded-t-lg border-x border-t", column.headerColor)}>
        <span className={cn("w-2 h-2 rounded-full", column.dotColor)} />
        <span className="text-xs font-semibold text-gray-700">{column.label}</span>
        <span className="ml-auto text-xs text-gray-400">{tasks.length}</span>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 min-h-48 p-2 rounded-b-lg border-x border-b border-gray-200 space-y-2 transition-colors",
          isOver ? "bg-violet-50 border-violet-200" : "bg-gray-50",
        )}
      >
        {tasks.length === 0 && !isOver && (
          <EmptyState message="" className="py-6 opacity-40" />
        )}
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
        {isOver && tasks.length === 0 && (
          <div className="h-16 border-2 border-dashed border-violet-300 rounded-lg" />
        )}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────
// Board
// ────────────────────────────────────────────────────────────
interface Props {
  tasks: Task[];
  onStatusChange: (taskId: number, newStatus: TaskStatus) => void;
}

export function KanbanBoard({ tasks, onStatusChange }: Props) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    // over.id is the column status (droppable id)
    const newStatus = over.id as TaskStatus;
    const task = tasks.find((t) => t.id === active.id);
    if (task && task.status !== newStatus) {
      onStatusChange(task.id, newStatus);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={tasks.filter((t) => t.status === col.id)}
          />
        ))}
      </div>

      <DragOverlay dropAnimation={{ duration: 150, easing: "ease-out" }}>
        {activeTask && <TaskCard task={activeTask} overlay />}
      </DragOverlay>
    </DndContext>
  );
}
