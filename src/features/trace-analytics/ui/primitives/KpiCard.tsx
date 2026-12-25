import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  MinusIcon,
} from "@phosphor-icons/react";
import { cn } from "@/src/shared/lib/cn";
import { Badge } from "@/src/shared/ui/coss/badge";
import type { KpiDelta } from "../../lib/analytics/compare";
import { Sparkline } from "./Sparkline";

interface KpiCardProps {
  readonly label: string;
  readonly value: string;
  /** Delta vs the previous period; null hides the badge. */
  readonly delta: KpiDelta | null;
  readonly hint?: string;
  /** Daily values for the trend sparkline (omit to hide). */
  readonly spark?: readonly number[];
}

/** Headline KPI tile: mono eyebrow, tabular value, delta chip, sparkline. */
export function KpiCard({ label, value, delta, hint, spark }: KpiCardProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-sm border border-border bg-card px-4 pt-3",
        spark?.length ? "pb-0" : "pb-3"
      )}
    >
      <p
        className="mb-1 line-clamp-1 font-mono text-[10px] uppercase tracking-[0.05em] text-muted-foreground/70"
        title={label}
      >
        {label}
      </p>
      <div className="flex flex-wrap items-baseline gap-2">
        <p className="text-2xl font-semibold leading-tight text-foreground tabular-nums">
          {value}
        </p>
        {delta ? (
          <Badge
            variant={
              delta.direction === "flat"
                ? "secondary"
                : delta.positive
                  ? "success"
                  : "error"
            }
            size="sm"
            className="text-[10px]"
          >
            {delta.direction === "up" ? (
              <ArrowUpRightIcon />
            ) : delta.direction === "down" ? (
              <ArrowDownRightIcon />
            ) : (
              <MinusIcon />
            )}
            {delta.text}
          </Badge>
        ) : null}
      </div>
      {hint ? (
        <p
          className="mt-1 line-clamp-1 text-xs text-muted-foreground/70"
          title={hint}
        >
          {hint}
        </p>
      ) : null}
      {spark?.length ? (
        <div className="-mx-4 mt-2">
          <Sparkline values={spark} />
        </div>
      ) : null}
    </div>
  );
}
