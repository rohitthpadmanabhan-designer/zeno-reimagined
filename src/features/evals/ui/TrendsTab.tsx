/**
 * Rates across the run history, one line per comparability group (env, ff,
 * trial count) — profile changes never masquerade as rate changes. The run
 * table below the charts deep-links into the Runs tab.
 */

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { buildTrendSeries } from "../lib/trends";
import { fmtPct, fmtRunDate } from "../lib/format";
import type { EvalSet } from "../model/types";
import { TrendLineChart } from "./charts/TrendLineChart";
import { ChartCard } from "./primitives/ChartCard";
import { InlineAlert } from "./primitives/InlineAlert";
import { QueryState } from "./primitives/QueryState";
import { SetSwitcher } from "./primitives/SetSwitcher";
import { useRunIndex } from "./use-evals-data";

interface TrendsTabProps {
  readonly set: EvalSet;
  readonly onSetChange: (set: EvalSet) => void;
  readonly onOpenRun: (runId: string) => void;
}

export function TrendsTab({ set, onSetChange, onOpenRun }: TrendsTabProps) {
  const index = useRunIndex();
  const runs = index.data?.[set] ?? [];
  const series = buildTrendSeries(runs);

  return (
    <div className="flex flex-col gap-4">
      <SetSwitcher value={set} onChange={onSetChange} />
      <QueryState
        isLoading={index.isLoading}
        error={index.error as Error | null}
        what="the run index"
      />
      {index.data && runs.length === 0 ? (
        <InlineAlert
          status="info"
          message="No committed runs for this set yet."
        />
      ) : null}
      {runs.length > 0 ? (
        <>
          <ChartCard
            title="Measured pass rate"
            description="pass / (pass + fail) per run. Lines never mix environments, tool profiles or trial counts; 1-trial series are smoke and read as directional only."
          >
            <TrendLineChart series={series} metric="passRate" />
          </ChartCard>
          <ChartCard
            title="Availability"
            description="Share of rows that did not error (errors are infrastructure, not quality)."
          >
            <TrendLineChart series={series} metric="availability" />
          </ChartCard>
          <ChartCard title="Runs" description="Newest first.">
            <Table className="text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead>date</TableHead>
                  <TableHead>build</TableHead>
                  <TableHead>profile</TableHead>
                  <TableHead className="text-right">pass rate</TableHead>
                  <TableHead className="text-right">rows</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...runs]
                  .sort((a, b) => b.started.localeCompare(a.started))
                  .map((run) => {
                    const verdicts = run.buckets?.verdicts;
                    const measured = verdicts
                      ? verdicts.pass + verdicts.fail
                      : 0;
                    return (
                      <TableRow key={run.runId}>
                        <TableCell>{fmtRunDate(run.started)}</TableCell>
                        <TableCell>
                          <span className="line-clamp-1" title={run.build}>
                            {run.build}
                          </span>
                        </TableCell>
                        <TableCell>
                          {run.environment} · {run.ff ?? "default"} ·{" "}
                          {run.numTrials}t
                        </TableCell>
                        <TableCell className="text-right">
                          {fmtPct(
                            verdicts && measured
                              ? verdicts.pass / measured
                              : null
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {run.buckets?.rowsTotal ?? "–"}
                        </TableCell>
                        <TableCell className="text-right">
                          <button
                            type="button"
                            className="cursor-pointer text-xs text-primary hover:underline"
                            onClick={() => onOpenRun(run.runId)}
                          >
                            inspect
                          </button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </ChartCard>
        </>
      ) : null}
    </div>
  );
}
