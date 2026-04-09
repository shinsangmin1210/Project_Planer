import { useState, useMemo, useRef } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { parseISO, differenceInDays, addDays, format, endOfMonth, eachMonthOfInterval } from "date-fns";
import { ko } from "date-fns/locale";
import type { TimelineMilestone } from "@/api/timeline";
import { cn } from "@/lib/utils";

const DAY_WIDTH = 20; // px per day
const ROW_HEIGHT = 36;
const LEFT_COL_WIDTH = 220;

const TASK_STATUS_COLOR: Record<string, string> = {
  todo: "bg-gray-300",
  in_progress: "bg-blue-400",
  review: "bg-yellow-400",
  done: "bg-green-400",
  hold: "bg-orange-300",
};

interface Props {
  milestones: TimelineMilestone[];
}

export function SingleGantt({ milestones }: Props) {
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);

  // Calculate full date range
  const { minDate, maxDate, totalDays } = useMemo(() => {
    const allDates: Date[] = [];
    for (const ms of milestones) {
      allDates.push(parseISO(ms.startDate), parseISO(ms.dueDate));
      for (const t of ms.tasks) {
        allDates.push(parseISO(t.startDate), parseISO(t.dueDate));
      }
    }
    if (allDates.length === 0) {
      const now = new Date();
      return { minDate: now, maxDate: addDays(now, 30), totalDays: 30 };
    }
    const min = new Date(Math.min(...allDates.map((d) => d.getTime())));
    const max = new Date(Math.max(...allDates.map((d) => d.getTime())));
    // Pad by 7 days on each side
    const padded_min = addDays(min, -7);
    const padded_max = addDays(max, 7);
    return {
      minDate: padded_min,
      maxDate: padded_max,
      totalDays: differenceInDays(padded_max, padded_min) + 1,
    };
  }, [milestones]);

  const totalWidth = totalDays * DAY_WIDTH;

  // Generate month headers
  const months = useMemo(() => {
    const starts = eachMonthOfInterval({ start: minDate, end: maxDate });
    return starts.map((monthStart) => {
      const mEnd = endOfMonth(monthStart);
      const clampedStart = monthStart < minDate ? minDate : monthStart;
      const clampedEnd = mEnd > maxDate ? maxDate : mEnd;
      const left = differenceInDays(clampedStart, minDate) * DAY_WIDTH;
      const width = (differenceInDays(clampedEnd, clampedStart) + 1) * DAY_WIDTH;
      return {
        label: format(monthStart, "yyyy년 M월", { locale: ko }),
        left,
        width,
      };
    });
  }, [minDate, maxDate]);

  function barStyle(startStr: string, endStr: string) {
    const start = parseISO(startStr);
    const end = parseISO(endStr);
    const left = Math.max(0, differenceInDays(start, minDate)) * DAY_WIDTH;
    const width = Math.max(DAY_WIDTH, (differenceInDays(end, start) + 1) * DAY_WIDTH);
    return { left, width };
  }

  function toggleCollapse(id: number) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  // Rows to render
  const rows = useMemo(() => {
    const result: Array<
      | { kind: "milestone"; ms: TimelineMilestone }
      | { kind: "task"; ms: TimelineMilestone; task: TimelineMilestone["tasks"][0] }
    > = [];
    for (const ms of milestones) {
      result.push({ kind: "milestone", ms });
      if (!collapsed.has(ms.id)) {
        for (const task of ms.tasks) {
          result.push({ kind: "task", ms, task });
        }
      }
    }
    return result;
  }, [milestones, collapsed]);

  // Today marker
  const todayLeft = differenceInDays(new Date(), minDate) * DAY_WIDTH;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex">
        {/* Left: name column */}
        <div className="flex-shrink-0" style={{ width: LEFT_COL_WIDTH }}>
          {/* Header */}
          <div
            className="bg-gray-50 border-b border-r border-gray-200 px-3 flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wide"
            style={{ height: 40 }}
          >
            마일스톤 / 일정
          </div>
          {/* Rows */}
          {rows.map((row, i) => (
            <div
              key={i}
              style={{ height: ROW_HEIGHT }}
              className={cn(
                "border-b border-r border-gray-100 flex items-center px-3 gap-2",
                row.kind === "milestone" ? "bg-gray-50" : "bg-white pl-7",
              )}
            >
              {row.kind === "milestone" ? (
                <>
                  <button
                    onClick={() => toggleCollapse(row.ms.id)}
                    className="p-0.5 text-gray-400 hover:text-gray-600 flex-shrink-0"
                  >
                    {collapsed.has(row.ms.id)
                      ? <ChevronRight size={13} />
                      : <ChevronDown size={13} />}
                  </button>
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: row.ms.color }}
                  />
                  <span className="text-xs font-semibold text-gray-800 truncate">{row.ms.name}</span>
                </>
              ) : (
                <span className="text-xs text-gray-600 truncate">{row.task.taskKey} {row.task.title}</span>
              )}
            </div>
          ))}
        </div>

        {/* Right: timeline */}
        <div className="flex-1 overflow-x-auto" ref={scrollRef}>
          <div style={{ width: totalWidth, minWidth: "100%" }}>
            {/* Month header */}
            <div className="relative bg-gray-50 border-b border-gray-200" style={{ height: 40 }}>
              {months.map((m) => (
                <div
                  key={m.label}
                  className="absolute inset-y-0 flex items-center border-r border-gray-200 px-2"
                  style={{ left: m.left, width: m.width }}
                >
                  <span className="text-xs font-medium text-gray-500 truncate">{m.label}</span>
                </div>
              ))}
              {/* Today marker header dot */}
              {todayLeft >= 0 && todayLeft <= totalWidth && (
                <div
                  className="absolute inset-y-0 w-px bg-red-400"
                  style={{ left: todayLeft }}
                />
              )}
            </div>

            {/* Bar rows */}
            <div className="relative">
              {/* Today line */}
              {todayLeft >= 0 && todayLeft <= totalWidth && (
                <div
                  className="absolute top-0 bottom-0 w-px bg-red-300 z-10"
                  style={{ left: todayLeft }}
                />
              )}

              {rows.map((row, i) => {
                const style = row.kind === "milestone"
                  ? barStyle(row.ms.startDate, row.ms.dueDate)
                  : barStyle(row.task.startDate, row.task.dueDate);

                return (
                  <div
                    key={i}
                    style={{ height: ROW_HEIGHT }}
                    className="relative border-b border-gray-100"
                  >
                    {/* Month grid lines */}
                    {months.map((m) => (
                      <div
                        key={m.label}
                        className="absolute inset-y-0 w-px bg-gray-100"
                        style={{ left: m.left }}
                      />
                    ))}

                    {/* Bar */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 rounded flex items-center px-2 overflow-hidden"
                      style={{
                        left: style.left,
                        width: style.width,
                        height: row.kind === "milestone" ? 22 : 16,
                        backgroundColor: row.kind === "milestone"
                          ? row.ms.color
                          : undefined,
                      }}
                    >
                      {row.kind === "milestone" ? (
                        <>
                          {/* Progress fill */}
                          <div
                            className="absolute inset-0 rounded opacity-30"
                            style={{
                              width: `${row.ms.progress}%`,
                              backgroundColor: "white",
                            }}
                          />
                          <span className="relative text-[10px] font-semibold text-white truncate z-10">
                            {row.ms.progress}%
                          </span>
                        </>
                      ) : (
                        <div
                          className={cn("w-full h-full rounded", TASK_STATUS_COLOR[row.task.status] ?? "bg-gray-300")}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 py-2 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-4 h-3 rounded bg-blue-500 inline-block" /> 마일스톤
        </span>
        <span className="flex items-center gap-1">
          <span className="w-4 h-2 rounded bg-gray-300 inline-block" /> 할 일
        </span>
        <span className="flex items-center gap-1">
          <span className="w-4 h-2 rounded bg-blue-400 inline-block" /> 진행중
        </span>
        <span className="flex items-center gap-1">
          <span className="w-4 h-2 rounded bg-green-400 inline-block" /> 완료
        </span>
        <span className="flex items-center gap-1">
          <span className="w-0.5 h-3 bg-red-400 inline-block" /> 오늘
        </span>
      </div>
    </div>
  );
}
