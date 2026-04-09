import { useMemo, useRef } from "react";
import { parseISO, differenceInDays, addDays, format, endOfMonth, eachMonthOfInterval } from "date-fns";
import { ko } from "date-fns/locale";
import type { TimelineProject } from "@/api/timeline";
import { StatusBadge } from "@/components/ui/StatusBadge";

const DAY_WIDTH = 18;
const ROW_HEIGHT = 40;
const LEFT_COL_WIDTH = 200;

const STATUS_BAR_COLOR: Record<string, string> = {
  active:   "#3b82f6",
  review:   "#f59e0b",
  critical: "#ef4444",
  hold:     "#9ca3af",
  done:     "#22c55e",
};

interface Props {
  projects: TimelineProject[];
}

export function PortfolioGantt({ projects }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const { minDate, maxDate, totalDays } = useMemo(() => {
    const allDates: Date[] = [];
    for (const p of projects) {
      allDates.push(parseISO(p.startDate), parseISO(p.dueDate));
    }
    if (allDates.length === 0) {
      const now = new Date();
      return { minDate: now, maxDate: addDays(now, 30), totalDays: 30 };
    }
    const min = new Date(Math.min(...allDates.map((d) => d.getTime())));
    const max = new Date(Math.max(...allDates.map((d) => d.getTime())));
    const paddedMin = addDays(min, -14);
    const paddedMax = addDays(max, 14);
    return {
      minDate: paddedMin,
      maxDate: paddedMax,
      totalDays: differenceInDays(paddedMax, paddedMin) + 1,
    };
  }, [projects]);

  const totalWidth = totalDays * DAY_WIDTH;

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

  const todayLeft = differenceInDays(new Date(), minDate) * DAY_WIDTH;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="flex">
        {/* Left: project names */}
        <div className="flex-shrink-0" style={{ width: LEFT_COL_WIDTH }}>
          <div
            className="bg-gray-50 border-b border-r border-gray-200 px-3 flex items-center text-xs font-semibold text-gray-500 uppercase tracking-wide"
            style={{ height: 40 }}
          >
            프로젝트
          </div>
          {projects.map((p) => (
            <div
              key={p.id}
              style={{ height: ROW_HEIGHT }}
              className="border-b border-r border-gray-100 flex items-center gap-2 px-3 bg-white"
            >
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: STATUS_BAR_COLOR[p.status] ?? "#9ca3af" }}
              />
              <span className="text-xs font-medium text-gray-800 truncate">{p.name}</span>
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
              {todayLeft >= 0 && todayLeft <= totalWidth && (
                <div className="absolute inset-y-0 w-px bg-red-400" style={{ left: todayLeft }} />
              )}
            </div>

            {/* Bar rows */}
            <div className="relative">
              {todayLeft >= 0 && todayLeft <= totalWidth && (
                <div
                  className="absolute top-0 bottom-0 w-px bg-red-300 z-10"
                  style={{ left: todayLeft }}
                />
              )}

              {projects.map((p) => {
                const style = barStyle(p.startDate, p.dueDate);
                const color = STATUS_BAR_COLOR[p.status] ?? "#9ca3af";

                return (
                  <div
                    key={p.id}
                    style={{ height: ROW_HEIGHT }}
                    className="relative border-b border-gray-100"
                  >
                    {months.map((m) => (
                      <div
                        key={m.label}
                        className="absolute inset-y-0 w-px bg-gray-100"
                        style={{ left: m.left }}
                      />
                    ))}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 rounded-md overflow-hidden flex items-center px-2"
                      style={{ left: style.left, width: style.width, height: 26, backgroundColor: color }}
                    >
                      {/* Progress overlay */}
                      <div
                        className="absolute inset-0 rounded-md opacity-25"
                        style={{ width: `${p.progress}%`, backgroundColor: "white" }}
                      />
                      <span className="relative text-[10px] font-semibold text-white truncate z-10">
                        {p.name} · {p.progress}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Status legend */}
      <div className="px-4 py-2 border-t border-gray-100 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        {Object.entries(STATUS_BAR_COLOR).map(([status, color]) => (
          <span key={status} className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: color }} />
            <StatusBadge status={status} />
          </span>
        ))}
        <span className="flex items-center gap-1">
          <span className="w-0.5 h-3 bg-red-400 inline-block" /> 오늘
        </span>
      </div>
    </div>
  );
}
