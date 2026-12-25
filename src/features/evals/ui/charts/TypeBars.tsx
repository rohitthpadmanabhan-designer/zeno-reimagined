import { PRIMARY_DIMENSIONS } from "../../lib/attribution";
import type { TypeBreakdownRow } from "../../lib/matrix";
import { fmtPct } from "../../lib/format";
import { DIMENSION_COLORS, PASS_COLOR } from "./palette";

/**
 * Stacked pass + primary-failure-mix bar per query type. Rows with no
 * measured cases render grey: the taxonomy doubles as the case-authoring
 * roadmap, so "no data yet" stays visible instead of disappearing.
 */
export function TypeBars({ rows }: { readonly rows: TypeBreakdownRow[] }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="mb-1 flex flex-wrap gap-3">
        <LegendSwatch color={PASS_COLOR} label="pass" />
        {PRIMARY_DIMENSIONS.map((dimension) => (
          <LegendSwatch
            key={dimension}
            color={DIMENSION_COLORS[dimension]}
            label={dimension}
          />
        ))}
      </div>
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-center gap-3"
          title={row.runId ? `from run ${row.runId}` : undefined}
        >
          <span
            className={`w-[7.5rem] shrink-0 text-right text-xs ${
              row.n === 0 ? "text-muted-foreground/70" : ""
            }`}
          >
            {row.label}
          </span>
          <div className="flex h-[14px] flex-1 overflow-hidden rounded-sm bg-muted">
            {row.n === 0 ? (
              <div className="h-full w-full bg-muted opacity-50" />
            ) : (
              <>
                <div
                  className="h-full"
                  style={{
                    width: `${(100 * row.pass) / row.n}%`,
                    backgroundColor: PASS_COLOR,
                  }}
                />
                {PRIMARY_DIMENSIONS.map((dimension) =>
                  row.byDimension[dimension] > 0 ? (
                    <div
                      key={dimension}
                      className="h-full"
                      style={{
                        width: `${(100 * row.byDimension[dimension]) / row.n}%`,
                        backgroundColor: DIMENSION_COLORS[dimension],
                      }}
                      title={`${dimension}: ${row.byDimension[dimension]}`}
                    />
                  ) : null
                )}
              </>
            )}
          </div>
          <span
            className={`w-28 shrink-0 text-xs tabular-nums ${
              row.n === 0 ? "text-muted-foreground/70" : ""
            }`}
          >
            {row.n > 0
              ? `${fmtPct(row.rate, 0)} n=${row.n}`
              : row.hasCases
                ? "not in this run"
                : "none · n=0"}
          </span>
        </div>
      ))}
    </div>
  );
}

function LegendSwatch({
  color,
  label,
}: {
  readonly color: string;
  readonly label: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <span
        className="h-[10px] w-[10px] rounded-[2px]"
        style={{ backgroundColor: color }}
      />
      <span className="text-[10px] text-muted-foreground/70">{label}</span>
    </div>
  );
}
