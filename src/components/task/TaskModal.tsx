import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { useMilestones } from "@/hooks/queries/useMilestones";
import { useModeStore } from "@/store/modeStore";
import type { Task, TaskCreateRequest, SubTask } from "@/types/task.types";
import { SubTaskList } from "./SubTaskList";

const taskSchema = z.object({
  title: z.string().min(1, "제목을 입력하세요"),
  description: z.string().optional(),
  milestoneId: z.coerce.number().min(1, "마일스톤을 선택하세요"),
  status: z.enum(["todo", "in_progress", "review", "done", "hold"]),
  priority: z.enum(["critical", "high", "medium", "low"]),
  category: z.enum(["dev", "plan", "qa", "design", "infra", "doc"]).optional(),
  assignee: z.string().optional(),
  startDate: z.string().transform((v) => (v === "" ? undefined : v)).optional(),
  dueDate: z.string().transform((v) => (v === "" ? undefined : v)).optional(),
  progress: z.coerce.number().min(0).max(100).optional(),
  estimatedHours: z.coerce.number().optional(),
  actualHours: z.coerce.number().optional(),
});

type FormData = z.infer<typeof taskSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Task | null;
  fixedMilestoneId?: number;
  onSubmit: (data: TaskCreateRequest & { milestoneId: number }) => Promise<void>;
}

export function TaskModal({ open, onOpenChange, initial, fixedMilestoneId, onSubmit }: Props) {
  const { activeProjectId } = useModeStore();
  const { data: milestones = [] } = useMilestones(activeProjectId ?? 0, { enabled: !fixedMilestoneId });
  const [subTasks, setSubTasks] = useState<SubTask[]>(initial?.subTasks ?? []);

  useEffect(() => {
    setSubTasks(initial?.subTasks ?? []);
  }, [initial?.id]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(taskSchema) as any,
    values: initial
      ? {
          title: initial.title,
          description: initial.description ?? "",
          milestoneId: initial.milestoneId,
          status: initial.status,
          priority: initial.priority,
          category: initial.category,
          assignee: initial.assignee,
          startDate: initial.startDate,
          dueDate: initial.dueDate,
          progress: initial.progress,
          estimatedHours: initial.estimatedHours,
          actualHours: initial.actualHours,
        }
      : { title: "", status: "todo", priority: "medium", milestoneId: fixedMilestoneId ?? 0, progress: 0 },
  });

  async function handleFormSubmit(data: FormData) {
    await onSubmit({ ...(data as TaskCreateRequest), milestoneId: data.milestoneId, subTasks });
    reset();
    setSubTasks([]);
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 w-full max-w-lg z-50 shadow-xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-5">
            <Dialog.Title className="text-base font-semibold text-gray-900">
              {initial ? "일정 편집" : "일정 추가"}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-1 text-gray-400 hover:text-gray-600 rounded"><X size={16} /></button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">제목 *</label>
              <input {...register("title")}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="일정 제목" />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
            </div>

            {/* 마일스톤 선택 (fixedMilestoneId가 없을 때만 표시) */}
            {!fixedMilestoneId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">마일스톤 *</label>
                <select {...register("milestoneId")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">선택하세요</option>
                  {milestones.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
                {errors.milestoneId && <p className="text-xs text-red-500 mt-1">{errors.milestoneId.message}</p>}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">상태</label>
                <select {...register("status")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="todo">할 일</option>
                  <option value="in_progress">진행중</option>
                  <option value="review">검토</option>
                  <option value="done">완료</option>
                  <option value="hold">보류</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">우선순위</label>
                <select {...register("priority")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="critical">긴급</option>
                  <option value="high">높음</option>
                  <option value="medium">중간</option>
                  <option value="low">낮음</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">카테고리</label>
                <select {...register("category")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">선택 안함</option>
                  <option value="dev">개발</option>
                  <option value="plan">기획</option>
                  <option value="qa">QA</option>
                  <option value="design">디자인</option>
                  <option value="infra">인프라</option>
                  <option value="doc">문서</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">담당자</label>
                <input {...register("assignee")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="담당자 이름" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">시작일</label>
                <input type="date" {...register("startDate")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">마감일</label>
                <input type="date" {...register("dueDate")}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">진행률(%)</label>
                <input type="number" {...register("progress")} min={0} max={100}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">예상 공수(h)</label>
                <input type="number" {...register("estimatedHours")} min={0}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">실제 공수(h)</label>
                <input type="number" {...register("actualHours")} min={0}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <SubTaskList subTasks={subTasks} onChange={setSubTasks} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Dialog.Close asChild>
                <button type="button" className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">취소</button>
              </Dialog.Close>
              <button type="submit" disabled={isSubmitting}
                className="px-4 py-2 text-sm text-white bg-gray-900 rounded-lg hover:bg-gray-700 disabled:opacity-50">
                {isSubmitting ? "저장 중..." : "저장"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
