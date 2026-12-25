"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDotsIcon,
  CaretLeftIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { format, isValid } from "date-fns";
import { withMask } from "use-mask-input";
import { Button } from "@/src/shared/ui/coss/button";
import { FieldLabel } from "@/src/shared/ui/coss/field";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/shared/ui/coss/popover";
import { cn } from "@/src/shared/lib/cn";

export interface DatePickerProps {
  dateRange: Date[];
  onChange: (dates: Date[]) => void;
  view?: "day" | "month" | "year";
}

const WEEK_DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function toUtcDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day));
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

function isSameMonth(a: Date, b: Date): boolean {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth()
  );
}

function isSameYear(a: Date, b: Date): boolean {
  return a.getUTCFullYear() === b.getUTCFullYear();
}

export function DatePicker(props: DatePickerProps) {
  const { dateRange, onChange, view = "day" } = props;

  const [calendarView, setCalendarView] = useState<"day" | "month" | "year">(
    view
  );
  useEffect(() => setCalendarView(view), [view]);

  const initialCursor = dateRange[0] ?? new Date();
  const [cursorYear, setCursorYear] = useState(initialCursor.getUTCFullYear());
  const [cursorMonth, setCursorMonth] = useState(initialCursor.getUTCMonth());

  const setNormalizedRange = useCallback(
    (range: Date[]) => {
      const [start, end] = range;
      if (start && end && end.getTime() < start.getTime()) {
        onChange([end, start]);
      } else {
        onChange(range);
      }
    },
    [onChange]
  );

  const handleSelectDate = (picked: Date) => {
    if (dateRange.length === 0 || dateRange.length >= 2) {
      setNormalizedRange([picked]);
    } else {
      setNormalizedRange([dateRange[0], picked]);
    }
  };

  const startTime = dateRange[0]?.getTime();
  const endTime = dateRange[1]?.getTime();
  const isInRange = (d: Date) => {
    if (startTime === undefined || endTime === undefined) return false;
    const t = d.getTime();
    return (
      t >= Math.min(startTime, endTime) && t <= Math.max(startTime, endTime)
    );
  };

  const daysInMonthGrid = useMemo(() => {
    const firstOfMonth = toUtcDate(cursorYear, cursorMonth, 1);
    const startOffset = firstOfMonth.getUTCDay();
    const cells: { date: Date; outside: boolean }[] = [];
    for (let i = 0; i < 42; i++) {
      const dayNum = i - startOffset + 1;
      const d = new Date(Date.UTC(cursorYear, cursorMonth, dayNum));
      cells.push({
        date: d,
        outside: d.getUTCMonth() !== cursorMonth,
      });
    }
    return cells;
  }, [cursorYear, cursorMonth]);

  const decadeStart = Math.floor(cursorYear / 10) * 10;
  const yearsGrid = useMemo(
    () => Array.from({ length: 12 }, (_, i) => decadeStart - 1 + i),
    [decadeStart]
  );

  const handlePrev = () => {
    if (calendarView === "day") {
      if (cursorMonth === 0) {
        setCursorMonth(11);
        setCursorYear((y) => y - 1);
      } else {
        setCursorMonth((m) => m - 1);
      }
    } else if (calendarView === "month") {
      setCursorYear((y) => y - 1);
    } else {
      setCursorYear((y) => y - 10);
    }
  };

  const handleNext = () => {
    if (calendarView === "day") {
      if (cursorMonth === 11) {
        setCursorMonth(0);
        setCursorYear((y) => y + 1);
      } else {
        setCursorMonth((m) => m + 1);
      }
    } else if (calendarView === "month") {
      setCursorYear((y) => y + 1);
    } else {
      setCursorYear((y) => y + 10);
    }
  };

  return (
    <div className="flex items-end gap-2">
      <div className="flex flex-col gap-1">
        <FieldLabel className="text-xs font-normal">From:</FieldLabel>
        <DateInput
          calendarView={view}
          onChange={(date) => {
            const next = [date ?? undefined, dateRange[1]].filter(
              Boolean
            ) as Date[];
            setNormalizedRange(next);
          }}
          value={dateRange[0] ?? null}
        />
      </div>
      <div className="flex flex-col gap-1">
        <FieldLabel className="text-xs font-normal">To:</FieldLabel>
        <DateInput
          calendarView={view}
          onChange={(date) => {
            const next = [dateRange[0], date ?? undefined].filter(
              Boolean
            ) as Date[];
            setNormalizedRange(next);
          }}
          value={dateRange[1] ?? null}
        />
      </div>
      <Popover
        onOpenChange={(open) => {
          if (open) setCalendarView(view);
        }}
      >
        <PopoverTrigger
          render={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Open calendar"
              className="self-end"
            >
              <CalendarDotsIcon />
            </Button>
          }
        />
        <PopoverContent side="top" className="w-72 p-3">
          <div className="mb-2 flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={handlePrev}
              aria-label="Previous"
            >
              <CaretLeftIcon />
            </Button>
            {calendarView === "year" ? (
              <span className="text-sm font-medium">
                {decadeStart} — {decadeStart + 9}
              </span>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setCalendarView(calendarView === "day" ? "month" : "year")
                }
              >
                {calendarView === "day"
                  ? `${MONTHS_SHORT[cursorMonth]} ${cursorYear}`
                  : cursorYear}
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={handleNext}
              aria-label="Next"
            >
              <CaretRightIcon />
            </Button>
          </div>

          {calendarView === "day" && (
            <div>
              <div className="grid grid-cols-7 text-center text-xs text-muted-foreground">
                {WEEK_DAYS.map((wd, i) => (
                  <div key={i} className="py-1 font-medium">
                    {wd}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center">
                {daysInMonthGrid.map(({ date, outside }, idx) => {
                  const selected =
                    (dateRange[0] && isSameDay(date, dateRange[0])) ||
                    (dateRange[1] && isSameDay(date, dateRange[1]));
                  const inRange = isInRange(date);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectDate(date)}
                      className={cn(
                        "h-8 w-full rounded-md text-xs transition-colors hover:bg-accent",
                        outside && "text-muted-foreground/50",
                        inRange && !selected && "bg-primary/15 text-foreground",
                        selected && "bg-primary text-primary-foreground"
                      )}
                    >
                      {date.getUTCDate()}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {calendarView === "month" && (
            <div className="grid grid-cols-4 gap-1">
              {MONTHS_SHORT.map((label, monthIdx) => {
                const d = toUtcDate(cursorYear, monthIdx, 1);
                const selected =
                  (dateRange[0] && isSameMonth(d, dateRange[0])) ||
                  (dateRange[1] && isSameMonth(d, dateRange[1]));
                const inRange = isInRange(d);
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      if (view === "month") {
                        handleSelectDate(d);
                      } else {
                        setCursorMonth(monthIdx);
                        setCalendarView("day");
                      }
                    }}
                    className={cn(
                      "rounded-md py-2 text-xs transition-colors hover:bg-accent",
                      inRange && !selected && "bg-primary/15 text-foreground",
                      selected && "bg-primary text-primary-foreground"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}

          {calendarView === "year" && (
            <div className="grid grid-cols-4 gap-1">
              {yearsGrid.map((yr) => {
                const d = toUtcDate(yr, 0, 1);
                const selected =
                  (dateRange[0] && isSameYear(d, dateRange[0])) ||
                  (dateRange[1] && isSameYear(d, dateRange[1]));
                const inRange = isInRange(d);
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      if (view === "year") {
                        handleSelectDate(d);
                      } else {
                        setCursorYear(yr);
                        setCalendarView("month");
                      }
                    }}
                    className={cn(
                      "rounded-md py-2 text-xs transition-colors hover:bg-accent",
                      inRange && !selected && "bg-primary/15 text-foreground",
                      selected && "bg-primary text-primary-foreground"
                    )}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

function getInputFormat(view: DatePickerProps["view"]) {
  const validate = (v: string) => {
    const date = new Date(v);
    return isValid(date) ? date : null;
  };

  switch (view) {
    case "year":
      return {
        ref: withMask("9999"),
        placeholder: "yyyy",
        toValue: (v: Date | null) => (v ? format(v, "yyyy") : ""),
        toDate: (v: string) => validate(`${v}/01/01`),
      };
    case "month":
      return {
        ref: withMask("9999/99"),
        placeholder: "yyyy/mm",
        toValue: (v: Date | null) => (v ? format(v, "yyyy/MM") : ""),
        toDate: (v: string) => validate(`${v}/01`),
      };
    default:
      return {
        ref: withMask("9999/99/99"),
        placeholder: "yyyy/mm/dd",
        toValue: (v: Date | null) => (v ? format(v, "yyyy/MM/dd") : ""),
        toDate: (v: string) => validate(v),
      };
  }
}

interface DateInputProps {
  calendarView: DatePickerProps["view"];
  onChange: (date: Date | null) => void;
  value: Date | null;
}

function DateInput(props: DateInputProps) {
  const { calendarView, onChange, value } = props;

  const { toValue, toDate, ...fieldProps } = useMemo(
    () => getInputFormat(calendarView),
    [calendarView]
  );

  const [draftValue, setDraftValue] = useState<string>(toValue(value));

  useEffect(() => {
    setDraftValue(toValue(value));
  }, [value, toValue]);

  const commitDate = (dateStr: string) => {
    const date = toDate(dateStr);
    if (date) {
      onChange(date);
    } else {
      setDraftValue(toValue(value));
    }
  };

  return (
    <Input
      {...fieldProps}
      size="sm"
      className="w-28"
      value={draftValue}
      onBlur={() => {
        commitDate(draftValue);
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter") {
          commitDate(draftValue);
        }
      }}
      onChange={(e) => setDraftValue(e.target.value)}
    />
  );
}
