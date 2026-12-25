import type { ReactNode } from "react";
import { cn } from "@/src/shared/lib/cn";
import { SERIF_STACK } from "../charts/palette";

interface ChartCardProps {
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
}

/** Panel frame for a chart or table section: serif display title over a
 * plain-English explainer, per the accuracy-dashboard design artefact. */
export function ChartCard({ title, description, children }: ChartCardProps) {
  return (
    <div className="min-w-0 rounded-sm border border-border bg-card p-5">
      <h3
        className={cn("text-base font-semibold", description ? "mb-1" : "mb-4")}
        style={{ fontFamily: SERIF_STACK }}
      >
        {title}
      </h3>
      {description ? (
        <p className="mb-4 max-w-[52rem] text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children}
    </div>
  );
}
