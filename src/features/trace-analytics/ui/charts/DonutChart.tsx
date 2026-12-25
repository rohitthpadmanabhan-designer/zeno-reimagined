import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/src/shared/lib/cn";
import type { LabelCount } from "../../lib/analytics/aggregations";
import { categoryColor, CHART_CHROME } from "./palette";
import { ChartTooltip } from "./ChartTooltip";
import { formatCount } from "../../lib/format";

interface DonutChartProps {
  readonly data: readonly LabelCount[];
  /** Explicit label → color map; falls back to the categorical palette. */
  readonly colors?: Readonly<Record<string, string>>;
  readonly height?: number;
  /** Caption under the center total, e.g. "traces" or "users". */
  readonly centerLabel?: string;
  /** When set, slices and legend rows render clickable and report the label. */
  readonly onSliceClick?: (label: string) => void;
}

/**
 * Donut with GNW conventions: center total, white slice seams, and a
 * value-annotated legend so every slice is directly readable.
 */
export function DonutChart({
  data,
  colors,
  height = 240,
  centerLabel = "total",
  onSliceClick,
}: DonutChartProps) {
  const visible = data.filter((d) => d.count > 0);
  const total = visible.reduce((acc, d) => acc + d.count, 0);
  const safeTotal = Math.max(1, total);
  const colorFor = (label: string, index: number) =>
    colors?.[label] ?? categoryColor(index);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div
        className="relative min-w-[180px] flex-1"
        style={{ height: `${height}px` }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible.map((d) => ({ ...d }))}
              dataKey="count"
              nameKey="label"
              startAngle={90}
              endAngle={-270}
              innerRadius="62%"
              outerRadius="92%"
              cornerRadius={3}
              paddingAngle={1.5}
              stroke={CHART_CHROME.surface}
              strokeWidth={1}
              isAnimationActive={false}
            >
              {visible.map((entry, i) => (
                <Cell
                  key={entry.label}
                  fill={colorFor(entry.label, i)}
                  cursor={onSliceClick ? "pointer" : undefined}
                  onClick={
                    onSliceClick ? () => onSliceClick(entry.label) : undefined
                  }
                />
              ))}
            </Pie>
            <Tooltip
              content={
                <ChartTooltip
                  formatValue={(v) =>
                    `${formatCount(v)} · ${((v / safeTotal) * 100).toFixed(1)}%`
                  }
                />
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xl leading-none font-semibold tabular-nums">
            {formatCount(total)}
          </p>
          <p className="mt-1 text-[10px] text-muted-foreground/70">
            {centerLabel}
          </p>
        </div>
      </div>

      <div className="flex max-w-[55%] min-w-[150px] flex-1 flex-col gap-1.5">
        {visible.map((entry, i) => (
          <div
            key={entry.label}
            className={cn(
              "flex items-center gap-2 rounded-sm",
              onSliceClick && "cursor-pointer hover:bg-muted/40"
            )}
            onClick={onSliceClick ? () => onSliceClick(entry.label) : undefined}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: colorFor(entry.label, i) }}
            />
            <span
              className="line-clamp-1 flex-1 text-xs text-muted-foreground"
              title={entry.label}
            >
              {entry.label}
            </span>
            <span className="font-mono text-xs tabular-nums">
              {formatCount(entry.count)}
            </span>
            <span className="w-[42px] text-right text-[10px] text-muted-foreground/70 tabular-nums">
              {((entry.count / safeTotal) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
