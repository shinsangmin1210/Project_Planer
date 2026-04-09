import { X, MessageSquare, RefreshCw, UserCheck, ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PriorityChip } from "@/components/ui/PriorityChip";
import { IssueCommentForm } from "./IssueCommentForm";
import { useIssueDetail } from "@/hooks/queries/useIssues";
import { useCreateIssueComment } from "@/hooks/queries/useIssues";
import type { Issue, IssueComment, IssueActionType } from "@/types/issue.types";

const ACTION_ICON: Record<IssueActionType, React.ElementType> = {
  comment: MessageSquare,
  status_change: RefreshCw,
  reassign: UserCheck,
};

const ACTION_LABEL: Record<IssueActionType, string> = {
  comment: "코멘트",
  status_change: "상태 변경",
  reassign: "재배정",
};

function CommentItem({ comment }: { comment: IssueComment }) {
  const Icon = ACTION_ICON[comment.actionType];
  const date = new Date(comment.createdAt).toLocaleDateString("ko-KR", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center">
        <span className="text-xs font-medium text-violet-700">
          {comment.author[0]}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-gray-900">{comment.author}</span>
          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
            <Icon size={11} />
            {ACTION_LABEL[comment.actionType]}
          </span>
          <span className="text-xs text-gray-400">{date}</span>
        </div>
        <p className="text-sm text-gray-700 bg-gray-50 rounded-lg px-3 py-2">{comment.content}</p>
      </div>
    </div>
  );
}

function issueKey(id: number) {
  return `I-${String(id).padStart(3, "0")}`;
}

interface Props {
  issue: Issue;
  onClose: () => void;
}

export function IssueDetail({ issue, onClose }: Props) {
  const { data: detail, isLoading } = useIssueDetail(issue.id);
  const createComment = useCreateIssueComment();

  async function handleComment(data: import("@/types/issue.types").IssueCommentCreateRequest) {
    await createComment.mutateAsync({ issueId: issue.id, ...data });
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div className="flex-1 bg-black/40" onClick={onClose} />

      {/* Panel */}
      <div className="w-full max-w-[520px] bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-gray-200">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs text-violet-600 font-medium">
                {issueKey(issue.id)}
              </span>
              <StatusBadge status={issue.status} />
            </div>
            <h2 className="text-sm font-semibold text-gray-900 leading-snug">
              {issue.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 rounded flex-shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body (scrollable) */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Meta */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-gray-400 mb-0.5">우선순위</p>
              <PriorityChip priority={issue.priority} />
            </div>
            <div>
              <p className="text-gray-400 mb-0.5">담당자</p>
              <p className="text-gray-800 font-medium">{issue.assignee ?? "-"}</p>
            </div>
            <div>
              <p className="text-gray-400 mb-0.5">보고자</p>
              <p className="text-gray-800">{issue.reporter ?? "-"}</p>
            </div>
            <div>
              <p className="text-gray-400 mb-0.5">마감일</p>
              <p className="text-gray-800">{issue.dueDate ?? "-"}</p>
            </div>
            {issue.taskTitle && (
              <div className="col-span-2">
                <p className="text-gray-400 mb-0.5">연관 일정</p>
                <span className="inline-flex items-center gap-1 text-violet-600 text-xs">
                  <ExternalLink size={11} />
                  {issue.taskTitle}
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          {detail?.description && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2">설명</p>
              <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-lg px-3 py-2">
                {detail.description}
              </p>
            </div>
          )}

          {/* Comments */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-3">
              조치 내역 {detail?.comments.length ? `(${detail.comments.length})` : ""}
            </p>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="h-16 bg-gray-50 rounded-lg animate-pulse" />
                ))}
              </div>
            ) : detail?.comments.length ? (
              <div className="space-y-4">
                {detail.comments.map((c) => (
                  <CommentItem key={c.id} comment={c} />
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400">아직 조치 내역이 없습니다.</p>
            )}
          </div>
        </div>

        {/* Comment Form */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <p className="text-xs font-medium text-gray-500 mb-2">조치 등록</p>
          <IssueCommentForm onSubmit={handleComment} />
        </div>
      </div>
    </div>
  );
}
