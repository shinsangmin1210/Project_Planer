import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import type { Sprint, SprintCreateRequest } from "@/types/sprint.types";

const sprintSchema = z.object({
  name:      z.string().min(1, "스프린트 이름을 입력하세요"),
  startDate: z.string().min(1, "시작일을 입력하세요"),
  endDate:   z.string().min(1, "종료일을 입력하세요"),
  goal:      z.string().optional(),
});

type FormData = z.infer<typeof sprintSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Sprint | null;
  onSubmit: (data: SprintCreateRequest) => Promise<void>;
}

const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const labelCls = "block text-sm font-medium text-gray-700 mb-1";

export function SprintModal({ open, onOpenChange, initial, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(sprintSchema) as any,
    values: initial
      ? { name: initial.name, startDate: initial.startDate, endDate: initial.endDate, goal: initial.goal ?? "" }
      : { name: "", startDate: "", endDate: "", goal: "" },
  });

  async function handleFormSubmit(data: FormData) {
    await onSubmit(data as SprintCreateRequest);
    reset();
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 w-full max-w-md z-50 shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <Dialog.Title className="text-base font-semibold text-gray-900">
              {initial ? "스프린트 편집" : "스프린트 생성"}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div>
              <label className={labelCls}>이름 *</label>
              <input {...register("name")} className={inputCls} placeholder="Sprint 18" />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>시작일 *</label>
                <input type="date" {...register("startDate")} className={inputCls} />
                {errors.startDate && <p className="text-xs text-red-500 mt-1">{errors.startDate.message}</p>}
              </div>
              <div>
                <label className={labelCls}>종료일 *</label>
                <input type="date" {...register("endDate")} className={inputCls} />
                {errors.endDate && <p className="text-xs text-red-500 mt-1">{errors.endDate.message}</p>}
              </div>
            </div>

            <div>
              <label className={labelCls}>목표</label>
              <textarea
                {...register("goal")}
                rows={2}
                className={`${inputCls} resize-none`}
                placeholder="이번 스프린트 목표를 입력하세요"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Dialog.Close asChild>
                <button type="button" className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">
                  취소
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-sm text-white bg-gray-900 rounded-lg hover:bg-gray-700 disabled:opacity-50"
              >
                {isSubmitting ? "저장 중..." : "저장"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
