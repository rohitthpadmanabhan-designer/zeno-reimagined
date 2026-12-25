/**
 * Shared Recharts legend: compact swatch chips, top-aligned so chart heights
 * stay predictable. Pass as <Legend content={<ChartLegend />} … />.
 */

interface LegendEntry {
  readonly value?: string | number;
  readonly color?: string;
}

/**
 * Legend itemSorter that keeps series in payload order (recharts sorts by
 * "value" by default, which breaks the fixed palette/severity ordering).
 * recharts 3.1 has no `itemSorter={null}`; a constant key with the stable
 * lodash sortBy is equivalent.
 */
export const keepPayloadOrder = () => 0;

interface ChartLegendProps {
  readonly payload?: readonly LegendEntry[];
  /** Show entries last-first (stacked charts read top-down). */
  readonly reverse?: boolean;
  /**
   * Label → swatch color override. Needed when recharts derives the series
   * color from a stroke that isn't the identity color (e.g. white area seams).
   */
  readonly colorMap?: Readonly<Record<string, string>>;
}

export function ChartLegend({
  payload,
  reverse = false,
  colorMap,
}: ChartLegendProps) {
  if (!payload?.length) return null;
  const entries = reverse ? [...payload].reverse() : [...payload];
  return (
    <div className="flex flex-wrap justify-end gap-x-4 gap-y-1 pb-2">
      {entries.map((entry, i) => (
        <div key={`${entry.value}-${i}`} className="flex items-center gap-1.5">
          <span
            className="h-2 w-2 shrink-0 rounded-[2px]"
            style={{
              backgroundColor:
                colorMap?.[String(entry.value)] ??
                entry.color ??
                "var(--color-muted-foreground)",
            }}
          />
          <span className="text-xs text-muted-foreground">
            {String(entry.value ?? "")}
          </span>
        </div>
      ))}
    </div>
  );
}
