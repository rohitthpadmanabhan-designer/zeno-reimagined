import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { countLabel } from "@/src/shared/lib/number-format";
import { formatDaySpan, formatShortDay } from "../lib/format-day";
import type { WeekCount, WeeklyNew } from "../lib/new-per-week";

/** One bar per week: how many of the subscriptions started in it. */
export function NewSubscriptionsChart({ weekly }: { weekly: WeeklyNew }) {
  const span = formatDaySpan(weekly.period.start, weekly.period.end);

  return (
    <>
      <p className="text-xs text-muted-foreground">
        {`${span}.`}
        {weekly.startsByDefault &&
          ' Set "Subscribed from" to see earlier weeks.'}
        {
          " Active subscriptions only. A subscription that was turned off is not counted."
        }
      </p>
      <div
        className="mt-2 h-40 w-full"
        role="img"
        aria-label={`New subscriptions per week, ${span}: ${weekly.weeks
          .map((w) => `week of ${formatShortDay(w.start)}, ${w.count}`)
          .join("; ")}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekly.weeks} margin={{ top: 4, right: 4, left: 0 }}>
            <CartesianGrid
              stroke="var(--color-border)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="start"
              axisLine={false}
              tickLine={false}
              tickFormatter={formatShortDay}
              minTickGap={16}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              width={32}
            />
            <Tooltip
              cursor={{ fill: "var(--color-muted)" }}
              animationDuration={100}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const w = payload[0]?.payload as WeekCount | undefined;
                const val = Number(payload[0]?.value ?? 0);
                return (
                  <div className="rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-sm">
                    {w && (
                      <div className="font-medium">
                        {formatDaySpan(w.start, w.end)}
                      </div>
                    )}
                    <div className="text-muted-foreground">
                      New: {countLabel(val, "subscription")}
                    </div>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="count"
              fill="var(--color-primary)"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
}
