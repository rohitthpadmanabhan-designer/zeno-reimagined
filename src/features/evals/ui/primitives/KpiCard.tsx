interface KpiCardProps {
  readonly label: string;
  readonly value: string;
  readonly hint?: string;
  /** Category colour for the value (the design tints KPI numbers). */
  readonly valueColor?: string;
}

/** Headline KPI tile: mono eyebrow + tabular value (adapted from
 * trace-analytics without the delta/sparkline machinery). */
export function KpiCard({ label, value, hint, valueColor }: KpiCardProps) {
  return (
    <div className="flex min-w-0 flex-col overflow-hidden rounded-sm border border-border bg-card px-4 py-3">
      <p
        className="mb-1 line-clamp-1 font-mono text-[10px] uppercase tracking-[0.05em] text-muted-foreground/70"
        title={label}
      >
        {label}
      </p>
      <p
        className="text-2xl font-semibold leading-tight tabular-nums"
        style={valueColor ? { color: valueColor } : undefined}
      >
        {value}
      </p>
      {hint ? (
        <p
          className="mt-1 line-clamp-2 text-xs text-muted-foreground/70"
          title={hint}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
