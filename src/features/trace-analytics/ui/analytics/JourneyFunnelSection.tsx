/**
 * Session-level journey funnel: where conversations stall on the way from a
 * question to a delivered insight. The strongest single view for spotting
 * product gaps in the AOI → dataset → insight pipeline.
 */

import { useMemo } from "react";
import { ChartCard } from "../charts/ChartCard";
import {
  computeJourneyFunnel,
  sessionKey,
  type FunnelStageKey,
} from "../../lib/analytics/funnel";
import { formatCount, formatPercent } from "../../lib/format";
import type { TraceRow } from "../../model/types";
import { useOpenTracesInExplorer } from "../useOpenTracesInExplorer";

interface JourneyFunnelSectionProps {
  readonly rows: readonly TraceRow[];
}

export function JourneyFunnelSection({ rows }: JourneyFunnelSectionProps) {
  const funnel = useMemo(() => computeJourneyFunnel(rows), [rows]);
  const openTraces = useOpenTracesInExplorer();

  /** All traces of the sessions that stalled before `stage`. */
  function openDropped(stage: Exclude<FunnelStageKey, "sessions">) {
    const dropped = new Set(funnel.droppedBefore[stage]);
    const stageLabel =
      funnel.stages.find((s) => s.key === stage)?.label ?? stage;
    openTraces(
      `Conversations dropped before "${stageLabel}"`,
      rows.filter((r) => dropped.has(sessionKey(r)))
    );
  }

  return (
    <ChartCard
      title="Conversation journey funnel"
      help="Of all conversations in the window, how many selected an area, analysed a dataset, and got an insight."
      info={
        <>
          Stages are cumulative at the <em>conversation</em> level: a thread
          counts in a stage only if it passed every earlier one (any turn can
          satisfy a stage). Big drops mark where users stall — a low
          area-selection rate points at AOI understanding, a low
          dataset-conversion at data discovery, a low insight-conversion at
          analysis completion. Use the &ldquo;view dropped&rdquo; links to open
          the traces of the conversations that stalled before a stage in the
          Trace Explorer.
          {!funnel.insightKnown ? (
            <>
              {" "}
              The insight stage is unavailable for this window — these traces
              predate the <code>has_insight</code> flag.
            </>
          ) : null}
        </>
      }
    >
      <div className="flex flex-col gap-3 py-2">
        {funnel.stages.map((stage, i) => {
          const unavailable = stage.key === "insight" && !funnel.insightKnown;
          const droppedCount =
            stage.key === "sessions" || unavailable
              ? 0
              : funnel.droppedBefore[stage.key].length;
          return (
            <div key={stage.key}>
              <div className="mb-1 flex justify-between gap-2 text-xs">
                <span className="font-medium text-muted-foreground">
                  {stage.label}
                </span>
                <div className="flex items-baseline gap-1 tabular-nums">
                  <span className="text-muted-foreground/70">
                    {unavailable
                      ? "not reported"
                      : `${formatCount(stage.count)} · ${formatPercent(stage.shareOfTotal)} of conversations${
                          i > 0
                            ? ` · ${formatPercent(stage.conversionFromPrev)} from previous`
                            : ""
                        }`}
                  </span>
                  {droppedCount > 0 ? (
                    <button
                      type="button"
                      className="cursor-pointer text-xs text-primary hover:underline"
                      onClick={() =>
                        openDropped(
                          stage.key as Exclude<FunnelStageKey, "sessions">
                        )
                      }
                      title="Open the traces of the conversations that stalled before this stage"
                    >
                      · view {formatCount(droppedCount)} dropped
                    </button>
                  ) : null}
                </div>
              </div>
              <div className="h-[18px] overflow-hidden rounded-sm bg-muted/40">
                <div
                  className={
                    unavailable
                      ? "h-full rounded-sm bg-border transition-[width] duration-300"
                      : "h-full rounded-sm bg-primary transition-[width] duration-300"
                  }
                  style={{
                    opacity: unavailable ? 0.4 : 0.85 - i * 0.12,
                    width: `${Math.max(stage.shareOfTotal * 100, stage.count > 0 ? 1.5 : 0)}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
        {funnel.totalSessions === 0 ? (
          <p className="text-xs text-muted-foreground/70">
            No conversations in the selected window.
          </p>
        ) : null}
      </div>
    </ChartCard>
  );
}
