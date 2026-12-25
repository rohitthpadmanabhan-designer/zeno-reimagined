import { fmtPct } from "../../lib/format";
import { BUCKET_BAR_COLOR, BUCKET_BAR_MUTED } from "./palette";

export interface BucketBarItem {
  readonly label: string;
  /** 0..1, or null when nothing was evaluated. */
  readonly value: number | null;
  /** Small print after the percentage (e.g. "407/438 checks"). */
  readonly detail?: string;
}

/** Horizontal rate bars, one per bucket. Null values render as unmeasured
 * (never as 0% — an unmeasured bucket must look unmeasured). */
export function BucketBar({ items }: { readonly items: BucketBarItem[] }) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3">
          <span className="w-[6.5rem] shrink-0 font-mono text-xs text-muted-foreground/70">
            {item.label}
          </span>
          <div className="h-[10px] flex-1 overflow-hidden rounded-full bg-muted">
            {item.value !== null ? (
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.round(item.value * 100)}%`,
                  backgroundColor: BUCKET_BAR_COLOR,
                }}
              />
            ) : (
              <div
                className="h-full w-full opacity-30"
                style={{ backgroundColor: BUCKET_BAR_MUTED }}
              />
            )}
          </div>
          <span className="w-14 text-right text-xs tabular-nums">
            {item.value !== null ? fmtPct(item.value, 0) : "n/a"}
          </span>
          {item.detail ? (
            <span className="w-32 shrink-0 text-xs text-muted-foreground/70">
              {item.detail}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
