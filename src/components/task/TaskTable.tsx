import { useMemo } from "react";
import {
  createColumnHelper, flexRender,
  getCoreRowModel, getFilteredRowModel, useReactTable,
} from "@tanstack/react-table";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PriorityChip } from "@/components/ui/PriorityChip";
import { CategoryTag } from "@/components/ui/CategoryTag";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { EmptyState } from "@/components/ui/EmptyState";
import { useModeStore } from "@/store/modeStore";
import type { Task } from "@/types/task.types";

const columnHelper = createColumnHelper<Task>();

interface Props {
  tasks: Task[];
  isLoading?: boolean;
  filterValue?: string;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskTable({ tasks, isLoading, filterValue, onEdit, onDelete }: Props) {
  const { mode } = useModeStore();

  const columns = useMemo(() => [
    columnHelper.accessor("taskKey", {
      header: "ID",
      size: 80,
      cell: (info) => (
        <span className="font-mono text-xs text-gray-500">{info.getValue()}</span>
      ),
    }),
    columnHelper.accessor("title", {
      header: "제목",
      cell: (info) => (
        <span className="text-sm text-gray-900 font-medium">{info.getValue()}</span>
      ),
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
    columnHelper.accessor("category", {
      header: "카테고리",
      size: 90,
      cell: (info) => info.getValue() ? <CategoryTag category={info.getValue()!} /> : null,
    }),
    columnHelper.accessor("milestoneName", {
      header: mode === "portfolio" ? "프로젝트" : "마일스톤",
      size: 120,
      cell: (info) => (
        <span className="text-xs text-gray-500">{info.getValue() ?? "-"}</span>
      ),
    }),
    columnHelper.accessor("assignee", {
      header: "담당자",
      size: 90,
      cell: (info) => <span className="text-xs text-gray-700">{info.getValue()}</span>,
    }),
    columnHelper.accessor("dueDate", {
      header: "마감일",
      size: 100,
      cell: (info) => <span className="text-xs text-gray-500">{info.getValue()}</span>,
    }),
    columnHelper.accessor("progress", {
      header: "진행률",
      size: 90,
      cell: (info) => (
        <div className="flex items-center gap-1.5">
          <ProgressBar value={info.getValue()} className="w-14" />
          <span className="text-xs text-gray-500">{info.getValue()}%</span>
        </div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      size: 50,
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
  ], [mode]);

  const table = useReactTable({
    data: tasks,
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
        <EmptyState message="일정이 없습니다" className="py-12" />
      )}
    </div>
  );
}
