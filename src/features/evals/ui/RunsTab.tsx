/**
 * Run drill-down: pick a run, see the client-side rollup and every case
 * row — failing first — with reasons, actuals, per-trial verdicts and
 * Langfuse trace links. The uid join to the case store tolerates misses
 * (a run's caseset_version can lag the current store).
 */

import { Fragment, useMemo, useState } from "react";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Input } from "@/src/shared/ui/coss/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { isInfoOnly } from "../lib/checks";
import { fmtCI, fmtLatency, fmtPct, fmtRunDate } from "../lib/format";
import { rollupRun } from "../lib/rollup";
import { seriesLabel } from "../lib/trends";
import { rowVerdict } from "../lib/verdict";
import type { CaseIndexEntry, CaseRow, EvalSet, Verdict } from "../model/types";
import { ChartCard } from "./primitives/ChartCard";
import { InlineAlert } from "./primitives/InlineAlert";
import { KpiCard } from "./primitives/KpiCard";
import { QueryState } from "./primitives/QueryState";
import { SetSwitcher } from "./primitives/SetSwitcher";
import { RunTierBadge, VerdictChip } from "./primitives/badges";
import { useCasesByUid, useRun, useRunIndex } from "./use-evals-data";

const VERDICT_ORDER: Record<Verdict, number> = {
  fail: 0,
  error: 1,
  uncovered: 2,
  pass: 3,
};

const VERDICT_FILTERS = ["all", "fail", "error", "uncovered", "pass"] as const;

function failedChecks(row: CaseRow): string[] {
  return Object.entries(row.checks)
    .filter(([name, value]) => value === 0 && !isInfoOnly(name))
    .map(([name]) => name)
    .sort();
}

function caseQueryText(entry: CaseIndexEntry | undefined): string | null {
  if (!entry) return null;
  if (entry.turns) return entry.turns.join("  →  ");
  return entry.query ?? null;
}

function RowDetail({
  row,
  caseEntry,
}: {
  readonly row: CaseRow;
  readonly caseEntry: CaseIndexEntry | undefined;
}) {
  const query = caseQueryText(caseEntry);
  return (
    <div className="rounded-sm bg-muted/40 p-3 text-xs">
      <p className="mb-1 font-semibold">
        {query ?? "Case no longer in the current store (stale uid)."}
      </p>
      {row.turnsDetail.length > 0 ? (
        <div className="mb-2 flex flex-col gap-1">
          {row.turnsDetail.map((turn, index) => (
            <div key={index} className="flex flex-wrap items-baseline gap-2">
              <Badge variant="outline" size="sm">
                t{index + 1}
              </Badge>
              <span>{turn.query}</span>
              <span className="text-muted-foreground/70">
                {fmtLatency(turn.latencyS)}
              </span>
              {turn.traceUrl ? (
                <a
                  href={turn.traceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-primary hover:underline"
                >
                  trace <ArrowSquareOutIcon size={12} />
                </a>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
      {row.error ? (
        <p className="mb-1 text-destructive">error: {row.error}</p>
      ) : null}
      {Object.entries(row.reasons).map(([check, reason]) => (
        <p key={check} className="mb-1">
          <span className="font-mono text-muted-foreground/70">{check}:</span>{" "}
          {reason}
        </p>
      ))}
      {Object.keys(row.actuals).length > 0 ? (
        <p className="text-muted-foreground/70">
          actuals:{" "}
          {Object.entries(row.actuals)
            .map(([check, actual]) => `${check} = ${actual}`)
            .join(" · ")}
        </p>
      ) : null}
      {row.trials.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {row.trials.map((trial, index) => {
            const failures = Object.entries(trial.checks).filter(
              ([name, value]) => value === 0 && !isInfoOnly(name)
            ).length;
            return (
              <Badge
                key={index}
                variant={failures ? "error" : "success"}
                size="sm"
              >
                trial {index + 1}: {failures ? `${failures} failing` : "clean"}
              </Badge>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

interface RunsTabProps {
  readonly set: EvalSet;
  readonly onSetChange: (set: EvalSet) => void;
  readonly runId: string | null;
  readonly onRunChange: (runId: string) => void;
}

export function RunsTab({
  set,
  onSetChange,
  runId,
  onRunChange,
}: RunsTabProps) {
  const index = useRunIndex();
  const runs = useMemo(
    () =>
      [...(index.data?.[set] ?? [])].sort((a, b) =>
        b.started.localeCompare(a.started)
      ),
    [index.data, set]
  );
  const selected = runs.find((run) => run.runId === runId) ?? runs[0] ?? null;
  const run = useRun(selected?.path ?? null);
  const cases = useCasesByUid(set);
  const rollup = useMemo(
    () =>
      run.data && cases.data ? rollupRun(run.data.rows, cases.data) : null,
    [run.data, cases.data]
  );

  const [verdictFilter, setVerdictFilter] =
    useState<(typeof VERDICT_FILTERS)[number]>("all");
  const [search, setSearch] = useState("");
  const [expandedUid, setExpandedUid] = useState<string | null>(null);

  const rows = useMemo(() => {
    if (!run.data) return [];
    const needle = search.trim().toLowerCase();
    return run.data.rows
      .map((row) => ({
        row,
        verdict: rowVerdict(row),
        caseEntry: cases.data?.get(row.uid),
      }))
      .filter(
        ({ verdict }) => verdictFilter === "all" || verdict === verdictFilter
      )
      .filter(({ row, caseEntry }) => {
        if (!needle) return true;
        const haystack =
          `${row.id} ${caseQueryText(caseEntry) ?? ""}`.toLowerCase();
        return haystack.includes(needle);
      })
      .sort(
        (a, b) =>
          VERDICT_ORDER[a.verdict] - VERDICT_ORDER[b.verdict] ||
          a.row.id.localeCompare(b.row.id)
      );
  }, [run.data, cases.data, verdictFilter, search]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SetSwitcher value={set} onChange={onSetChange} />
        <select
          className="h-8 w-[30rem] max-w-full rounded-md border border-input bg-background px-2.5 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          value={selected?.runId ?? ""}
          onChange={(event) => onRunChange(event.currentTarget.value)}
        >
          {runs.map((entry) => (
            <option key={entry.runId} value={entry.runId}>
              {fmtRunDate(entry.started)} · {entry.build} · {seriesLabel(entry)}
            </option>
          ))}
        </select>
        {selected ? <RunTierBadge run={selected} /> : null}
      </div>

      <QueryState
        isLoading={index.isLoading || run.isLoading || cases.isLoading}
        error={(index.error ?? run.error ?? cases.error) as Error | null}
        what="the run"
      />
      {index.data && !selected ? (
        <InlineAlert
          status="info"
          message="No committed runs for this set yet."
        />
      ) : null}

      {rollup && selected ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <KpiCard
            label="Quality rate"
            value={fmtPct(rollup.overall.rate)}
            hint={`95% CI ${fmtCI(rollup.overall.ciLow, rollup.overall.ciHigh)} · n=${rollup.overall.n}`}
          />
          <KpiCard
            label="Strict rate"
            value={fmtPct(rollup.overall.strictRate)}
            hint="clean on every trial"
          />
          <KpiCard
            label="Availability"
            value={fmtPct(rollup.availability)}
            hint={`${rollup.errored.length} errored`}
          />
          <KpiCard
            label="Uncovered / stale"
            value={`${rollup.uncovered.length} / ${rollup.stale.length}`}
            hint="reported, never counted"
          />
          <KpiCard
            label="Verdicts"
            value={`${rollup.verdicts.pass}✓ ${rollup.verdicts.fail}✗`}
            hint={`${rollup.verdicts.error} error · ${rollup.verdicts.uncovered} uncovered`}
          />
        </div>
      ) : null}

      {run.data ? (
        <ChartCard
          title="Cases"
          description="Failing first. Click a row for the prompt, reasons, actuals and per-trial verdicts."
        >
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <select
              className="h-7 w-40 rounded-md border border-input bg-background px-2 text-xs shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
              value={verdictFilter}
              onChange={(event) =>
                setVerdictFilter(
                  event.currentTarget.value as (typeof VERDICT_FILTERS)[number]
                )
              }
            >
              {VERDICT_FILTERS.map((filter) => (
                <option key={filter} value={filter}>
                  {filter === "all" ? "all verdicts" : filter}
                </option>
              ))}
            </select>
            <Input
              size="sm"
              className="w-72 max-w-full"
              placeholder="Filter by case id or prompt text"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
            />
            <span className="text-xs text-muted-foreground/70">
              {rows.length} of {run.data.rows.length} rows
            </span>
          </div>
          <Table className="text-sm">
            <TableHeader>
              <TableRow>
                <TableHead>case</TableHead>
                <TableHead>cohort</TableHead>
                <TableHead>verdict</TableHead>
                <TableHead>failing checks</TableHead>
                <TableHead className="text-right">latency</TableHead>
                <TableHead>trace</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ row, verdict, caseEntry }) => {
                const failures = failedChecks(row);
                const expanded = expandedUid === row.uid;
                return (
                  <Fragment key={row.uid}>
                    <TableRow
                      onClick={() => setExpandedUid(expanded ? null : row.uid)}
                      className={`cursor-pointer hover:bg-muted/40 ${
                        expanded ? "bg-muted/40" : ""
                      }`}
                    >
                      <TableCell className="font-mono text-xs">
                        {row.id}
                        {row.slow ? (
                          <Badge className="ml-1" variant="warning" size="sm">
                            slow
                          </Badge>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground/70">
                        {caseEntry
                          ? [
                              caseEntry.set,
                              caseEntry.group,
                              caseEntry.difficulty,
                            ]
                              .filter(Boolean)
                              .join(" · ")
                          : "stale"}
                      </TableCell>
                      <TableCell>
                        <VerdictChip verdict={verdict} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {failures.slice(0, 4).map((check) => (
                            <Badge
                              key={check}
                              variant="error"
                              size="sm"
                              className="text-[10px]"
                            >
                              {check}
                            </Badge>
                          ))}
                          {failures.length > 4 ? (
                            <Badge
                              variant="error"
                              size="sm"
                              className="text-[10px]"
                            >
                              +{failures.length - 4}
                            </Badge>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        {fmtLatency(row.latencyS)}
                      </TableCell>
                      <TableCell>
                        {row.traceUrl ? (
                          <a
                            href={row.traceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline"
                            onClick={(event) => event.stopPropagation()}
                          >
                            open <ArrowSquareOutIcon size={12} />
                          </a>
                        ) : null}
                      </TableCell>
                    </TableRow>
                    {expanded ? (
                      <TableRow>
                        <TableCell colSpan={6} className="p-2">
                          <RowDetail row={row} caseEntry={caseEntry} />
                        </TableCell>
                      </TableRow>
                    ) : null}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </ChartCard>
      ) : null}
    </div>
  );
}
