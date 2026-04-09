import { useMemo } from "react";
import {
  createColumnHelper, flexRender,
  getCoreRowModel, getFilteredRowModel, useReactTable,
} from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Trash2, MessageSquare, Bug, Sparkles, TrendingUp, HelpCircle } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PriorityChip } from "@/components/ui/PriorityChip";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";
import type { Issue, IssueType } from "@/types/issue.types";

const TYPE_MAP: Record<IssueType, { label: string; icon: React.ElementType; className: string }> = {
  bug:         { label: "버그",   icon: Bug,        className: "bg-red-100 text-red-700" },
  feature:     { label: "기능",   icon: Sparkles,   className: "bg-green-100 text-green-700" },
  improvement: { label: "개선",   icon: TrendingUp, className: "bg-blue-100 text-blue-700" },
  question:    { label: "문의",   icon: HelpCircle, className: "bg-gray-100 text-gray-600" },
};

function IssueTypeTag({ type }: { type: IssueType }) {
  const config = TYPE_MAP[type] ?? TYPE_MAP.question;
  const Icon = config.icon;
  return (
    <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium", config.className)}>
      <Icon size={11} />
      {config.label}
    </span>
  );
}

function issueKey(id: number) {
  return `I-${String(id).padStart(3, "0")}`;
}

const columnHelper = createColumnHelper<Issue>();

interface Props {
  issues: Issue[];
  isLoading?: boolean;
  filterValue?: string;
  onEdit: (issue: Issue) => void;
  onDelete: (issue: Issue) => void;
  onDetail: (issue: Issue) => void;
}

export function IssueTable({ issues, isLoading, filterValue, onEdit, onDelete, onDetail }: Props) {
  const columns = useMemo(() => [
    columnHelper.accessor("id", {
      header: "ID",
      size: 70,
      cell: (info) => (
        <button
          onClick={() => onDetail(info.row.original)}
          className="font-mono text-xs text-violet-600 hover:underline"
        >
          {issueKey(info.getValue())}
        </button>
      ),
    }),
    columnHelper.accessor("title", {
      header: "제목",
      cell: (info) => (
        <button
          onClick={() => onDetail(info.row.original)}
          className="text-sm text-gray-900 font-medium text-left hover:text-violet-600 transition-colors line-clamp-1"
        >
          {info.getValue()}
        </button>
      ),
    }),
    columnHelper.accessor("type", {
      header: "타입",
      size: 80,
      cell: (info) => <IssueTypeTag type={info.getValue()} />,
    }),
    columnHelper.accessor("status", {
      header: "상태",
      size: 90,
      cell: (info) => <StatusBadge status={info.getValue()} />,
    }),
    columnHelper.accessor("priority", {
      header: "우선순위",
      size: 80,
      cell: (info) => <PriorityChip priority={info.getValue()} />,
    }),
    columnHelper.accessor("assignee", {
      header: "담당자",
      size: 90,
      cell: (info) => (
        <span className="text-xs text-gray-700">{info.getValue() ?? "-"}</span>
      ),
    }),
    columnHelper.accessor("dueDate", {
      header: "마감일",
      size: 100,
      cell: (info) => (
        <span className="text-xs text-gray-500">{info.getValue() ?? "-"}</span>
      ),
    }),
    columnHelper.accessor("taskTitle", {
      header: "연관 일정",
      size: 140,
      cell: (info) => (
        <span className="text-xs text-gray-500 truncate">{info.getValue() ?? "-"}</span>
      ),
    }),
    columnHelper.accessor("commentCount", {
      header: "",
      size: 50,
      cell: (info) => (
        info.getValue() > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs text-gray-400">
            <MessageSquare size={11} />
            {info.getValue()}
          </span>
        ) : null
      ),
    }),
    columnHelper.display({
      id: "actions",
      size: 40,
      cell: ({ row }) => (
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
              <MoreHorizontal size={14} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              className="bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[100px] z-50"
            >
              <DropdownMenu.Item
                onClick={() => onEdit(row.original)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                <Pencil size={12} /> 편집
              </DropdownMenu.Item>
              <DropdownMenu.Item
                onClick={() => onDelete(row.original)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={12} /> 삭제
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      ),
    }),
  ], [onEdit, onDelete, onDetail]);

  const table = useReactTable({
    data: issues,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: { globalFilter: filterValue ?? "" },
    globalFilterFn: "includesString",
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 border-b border-gray-100 animate-pulse bg-gray-50" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => (
                <th
                  key={header.id}
                  style={{ width: header.getSize() }}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                >
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-gray-100">
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="hover:bg-gray-50 transition-colors">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {table.getRowModel().rows.length === 0 && (
        <EmptyState message="이슈가 없습니다" className="py-12" />
      )}
    </div>
  );
}
