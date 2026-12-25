/**
 * Unmet demand: the asks the agent didn't serve, grouped so repeated requests
 * read as feature gaps, plus friction shares (unserved / defer / retry rate).
 * Each row links into the Trace Explorer pre-filtered on that prompt.
 */

import { useMemo } from "react";
import { Link } from "@/src/shared/lib/router";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { ChartCard } from "../charts/ChartCard";
import { OUTCOME_COLORS, OUTCOME_LABELS } from "../charts/palette";
import { StatCards } from "../primitives/StatCards";
import { tabHref } from "../links";
import { computeUnmetDemand } from "../../lib/analytics/unmetDemand";
import { formatCount, formatPercent, snippet } from "../../lib/format";
import type { TraceRow } from "../../model/types";

interface UnmetDemandSectionProps {
  readonly rows: readonly TraceRow[];
}

export function UnmetDemandSection({ rows }: UnmetDemandSectionProps) {
  const demand = useMemo(() => computeUnmetDemand(rows), [rows]);

  return (
    <div className="flex flex-col gap-4">
      <StatCards
        items={[
          {
            label: "Unserved turns",
            value: formatPercent(demand.unservedShare),
            hint: "Turns whose outcome was not ANSWER",
          },
          {
            label: "Deferred (declined)",
            value: formatPercent(demand.deferShare),
            hint: "Agent said it can't do this",
          },
          {
            label: "Retry rate",
            value: formatPercent(demand.retryShare),
            hint: "Same prompt repeated back-to-back in a thread",
          },
          {
            label: "Distinct unmet asks",
            value: formatCount(demand.distinctCount),
            hint:
              demand.distinctCount > demand.topPrompts.length
                ? `Unique unserved prompts (top ${demand.topPrompts.length} below)`
                : "Unique unserved prompts",
          },
        ]}
      />

      <ChartCard
        title="Top unserved asks"
        help="Prompts that most often ended without an answer — repeated asks are candidate feature gaps."
        info={
          <>
            Unserved turns (outcome ≠ ANSWER) grouped by normalized prompt text,
            so only near-exact repeats group together — paraphrases of the same
            ask appear as separate rows, which <em>understates</em>
            true demand. High user counts matter more than high turn counts:
            five different people asking beats one person retrying. Click
            “Traces” to inspect the underlying conversations.
          </>
        }
      >
        {demand.topPrompts.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground/70">
            Nothing unserved in this window — every turn ended in an answer.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead className="font-normal text-muted-foreground/70">
                    Prompt
                  </TableHead>
                  <TableHead className="text-right font-normal text-muted-foreground/70">
                    Turns
                  </TableHead>
                  <TableHead className="text-right font-normal text-muted-foreground/70">
                    Users
                  </TableHead>
                  <TableHead className="font-normal text-muted-foreground/70">
                    Top outcome
                  </TableHead>
                  <TableHead className="font-normal text-muted-foreground/70">
                    Open
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {demand.topPrompts.map((item, idx) => (
                  <TableRow
                    key={item.normalized}
                    className={idx % 2 === 1 ? "bg-muted/20" : undefined}
                  >
                    <TableCell className="max-w-[480px]">
                      <p className="line-clamp-2 text-sm" title={item.prompt}>
                        {snippet(item.prompt, 160)}
                      </p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCount(item.count)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCount(item.userCount)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 shrink-0 rounded-[2px]"
                          style={{
                            backgroundColor:
                              OUTCOME_COLORS[
                                OUTCOME_LABELS[item.topOutcome] ??
                                  item.topOutcome
                              ] ?? "var(--color-border)",
                          }}
                        />
                        <span className="text-xs">
                          {OUTCOME_LABELS[item.topOutcome] ?? item.topOutcome}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Link
                        href={tabHref("traces", { prompt: item.prompt })}
                        className="text-sm text-primary hover:underline"
                      >
                        Traces
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </ChartCard>
    </div>
  );
}
