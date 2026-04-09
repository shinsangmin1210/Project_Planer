import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import type { Issue, IssueCreateRequest } from "@/types/issue.types";

const issueSchema = z.object({
  title: z.string().min(1, "제목을 입력하세요"),
  description: z.string().optional(),
  type: z.enum(["bug", "feature", "improvement", "question"]),
  priority: z.enum(["critical", "high", "medium", "low"]),
  reporter: z.string().optional(),
  assignee: z.string().optional(),
  dueDate: z.string().transform((v) => (v === "" ? undefined : v)).optional(),
  taskId: z.coerce.number().optional(),
});

type FormData = z.infer<typeof issueSchema>;

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: Issue | null;
  onSubmit: (data: IssueCreateRequest) => Promise<void>;
}

const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500";
const labelCls = "block text-sm font-medium text-gray-700 mb-1";

export function IssueModal({ open, onOpenChange, initial, onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(issueSchema) as any,
    values: initial
      ? {
          title: initial.title,
          description: initial.description ?? "",
          type: initial.type,
          priority: initial.priority,
          reporter: initial.reporter ?? "",
          assignee: initial.assignee ?? "",
          dueDate: initial.dueDate ?? "",
          taskId: initial.taskId,
        }
      : { title: "", description: "", type: "bug", priority: "medium", reporter: "", assignee: "", dueDate: "" },
  });

  async function handleFormSubmit(data: FormData) {
    await onSubmit(data as IssueCreateRequest);
    reset();
    onOpenChange(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl p-6 w-full max-w-lg z-50 shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <Dialog.Title className="text-base font-semibold text-gray-900">
              {initial ? "이슈 편집" : "이슈 등록"}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                <X size={16} />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
            <div>
              <label className={labelCls}>제목 *</label>
              <input {...register("title")} className={inputCls} placeholder="이슈 제목" />
              {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
            </div>

            <div>
              <label className={labelCls}>설명</label>
              <textarea
                {...register("description")}
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder="이슈 상세 설명"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>타입 *</label>
                <select {...register("type")} className={inputCls}>
                  <option value="bug">버그</option>
                  <option value="feature">기능</option>
                  <option value="improvement">개선</option>
                  <option value="question">문의</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>우선순위 *</label>
                <select {...register("priority")} className={inputCls}>
                  <option value="critical">긴급</option>
                  <option value="high">높음</option>
                  <option value="medium">중간</option>
                  <option value="low">낮음</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>보고자</label>
                <input {...register("reporter")} className={inputCls} placeholder="이름" />
              </div>
              <div>
                <label className={labelCls}>담당자</label>
                <input {...register("assignee")} className={inputCls} placeholder="이름" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>마감일</label>
                <input type="date" {...register("dueDate")} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>연관 일정 ID</label>
                <input
                  type="number"
                  {...register("taskId")}
                  className={inputCls}
                  placeholder="일정 ID (선택)"
                />
              </div>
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
                className="px-4 py-2 text-sm text-white bg-violet-600 rounded-lg hover:bg-violet-700 disabled:opacity-50"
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
