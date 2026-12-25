/**
 * Shared Recharts tooltip: GNW panel styling with monospace tabular values.
 * Pass as <Tooltip content={<ChartTooltip formatValue={…} />} />.
 */

interface TooltipEntry {
  readonly name?: string | number;
  readonly value?: unknown;
  readonly color?: string;
  readonly payload?: Record<string, unknown>;
}

interface ChartTooltipProps {
  readonly active?: boolean;
  readonly label?: string | number;
  readonly payload?: readonly TooltipEntry[];
  /** Formats a numeric value for display (per-series name available). */
  readonly formatValue?: (value: number, name: string) => string;
  /** Overrides the header line (defaults to the axis label). */
  readonly formatLabel?: (
    label: string | number | undefined,
    payload: readonly TooltipEntry[]
  ) => string;
  /** Render series in reverse payload order (stacks read top-down). */
  readonly reverse?: boolean;
  /**
   * Series name → swatch color override, for charts where recharts reports a
   * non-identity color (e.g. areas with white seam strokes).
   */
  readonly colorMap?: Readonly<Record<string, string>>;
}

export function ChartTooltip({
  active,
  label,
  payload,
  formatValue,
  formatLabel,
  reverse = false,
  colorMap,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  const header = formatLabel
    ? formatLabel(label, payload)
    : label != null
      ? String(label)
      : "";
  const entries = reverse ? [...payload].reverse() : payload;

  return (
    <div className="min-w-[160px] rounded-sm border border-border bg-card px-3 py-2 drop-shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
      {header ? (
        <p className="mb-1.5 line-clamp-1 text-xs font-semibold text-muted-foreground">
          {header}
        </p>
      ) : null}
      <div className="flex flex-col gap-1">
        {entries.map((entry, i) => {
          const name = String(entry.name ?? "");
          const numeric = Number(entry.value);
          const display = Number.isFinite(numeric)
            ? formatValue
              ? formatValue(numeric, name)
              : numeric.toLocaleString()
            : String(entry.value ?? "");
          return (
            <div key={`${name}-${i}`} className="flex items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-[2px]"
                style={{
                  backgroundColor:
                    colorMap?.[name] ??
                    entry.color ??
                    "var(--color-muted-foreground)",
                }}
              />
              <span className="line-clamp-1 flex-1 text-xs text-muted-foreground">
                {name}
              </span>
              <span className="font-mono text-xs font-medium tabular-nums">
                {display}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
