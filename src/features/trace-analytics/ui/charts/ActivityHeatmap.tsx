/** Weekday × hour-of-day heat grid showing when traffic arrives (UTC). */

import { Fragment } from "react";
import type { HourlyActivity } from "../../lib/analytics/activity";
import { SEQUENTIAL_BLUE, sequentialBlue } from "./palette";
import { formatCount } from "../../lib/format";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
/** Hour labels every 3 hours keep the axis readable at cell width. */
const HOUR_LABEL_STEP = 3;

interface ActivityHeatmapProps {
  readonly activity: HourlyActivity;
}

export function ActivityHeatmap({ activity }: ActivityHeatmapProps) {
  const { cells, maxCount } = activity;
  const safeMax = Math.max(1, maxCount);

  return (
    <div>
      <div className="grid grid-cols-[max-content_repeat(24,1fr)] items-center gap-[2px]">
        {WEEKDAYS.map((day, weekday) => (
          <Fragment key={day}>
            <span className="pr-2 text-right font-mono text-[10px] text-muted-foreground/70">
              {day}
            </span>
            {cells
              .filter((c) => c.weekday === weekday)
              .map((cell) => (
                <div
                  key={`${cell.weekday}-${cell.hour}`}
                  className="h-[18px] rounded-[2px]"
                  style={{
                    backgroundColor: sequentialBlue(cell.count / safeMax),
                  }}
                  title={`${day} ${String(cell.hour).padStart(2, "0")}:00–${String(
                    (cell.hour + 1) % 24
                  ).padStart(
                    2,
                    "0"
                  )}:00 UTC · ${formatCount(cell.count)} traces`}
                />
              ))}
          </Fragment>
        ))}
        {/* Hour axis row */}
        <div />
        {Array.from({ length: 24 }, (_, hour) => (
          <span
            key={hour}
            className="text-left font-mono text-[10px] text-muted-foreground/70"
          >
            {hour % HOUR_LABEL_STEP === 0 ? String(hour).padStart(2, "0") : ""}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground/70">0</span>
        <div
          className="h-2 w-[120px] rounded-full"
          style={{
            background: `linear-gradient(90deg, ${SEQUENTIAL_BLUE.from}, ${SEQUENTIAL_BLUE.to})`,
          }}
        />
        <span className="text-[10px] text-muted-foreground/70">
          {formatCount(maxCount)} traces/hour · times in UTC
        </span>
      </div>
    </div>
  );
}
