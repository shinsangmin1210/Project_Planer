import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";
import type { IssueCommentCreateRequest } from "@/types/issue.types";

const commentSchema = z.object({
  actionType: z.enum(["comment", "status_change", "reassign"]),
  content: z.string().min(1, "내용을 입력하세요"),
  author: z.string().min(1, "작성자를 입력하세요"),
});

type FormData = z.infer<typeof commentSchema>;

interface Props {
  onSubmit: (data: IssueCommentCreateRequest) => Promise<void>;
}

const ACTION_LABELS: Record<string, string> = {
  comment: "코멘트",
  status_change: "상태 변경",
  reassign: "재배정",
};

export function IssueCommentForm({ onSubmit }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(commentSchema),
    defaultValues: { actionType: "comment", content: "", author: "" },
  });

  async function handleFormSubmit(data: FormData) {
    await onSubmit(data as IssueCommentCreateRequest);
    reset({ actionType: data.actionType, author: data.author, content: "" });
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-3">
      <div className="flex gap-2">
        <div className="flex-1">
          <input
            {...register("author")}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            placeholder="작성자"
          />
          {errors.author && <p className="text-xs text-red-500 mt-0.5">{errors.author.message}</p>}
        </div>
        <select
          {...register("actionType")}
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
        >
          {Object.entries(ACTION_LABELS).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-2">
        <div className="flex-1">
          <textarea
            {...register("content")}
            rows={2}
            className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            placeholder="조치 내용을 입력하세요"
          />
          {errors.content && <p className="text-xs text-red-500 mt-0.5">{errors.content.message}</p>}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="self-start px-3 py-2 text-sm text-white bg-violet-600 rounded-lg hover:bg-violet-700 disabled:opacity-50 flex items-center gap-1"
        >
          <Send size={14} />
        </button>
      </div>
    </form>
  );
}
