/**
 * Case-store coverage for a set: what the cases contain and which buckets
 * their implied checks reach — rendered from the committed coverage.json
 * (COVERAGE.md as data), independent of any run. Known gaps lead the page;
 * counts use the same ROBUST / THIN / GAP categorical language as the
 * coverage matrix (floor of 3, the audit coverage floor).
 */

import { Badge } from "@/src/shared/ui/coss/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { BUCKETS } from "../model/config";
import { fmtPct } from "../lib/format";
import { matrixCategory } from "../lib/matrix";
import type { EvalSet } from "../model/types";
import { CategoryBadge } from "./charts/CoverageMatrixGrid";
import { ChartCard } from "./primitives/ChartCard";
import { KpiCard } from "./primitives/KpiCard";
import { QueryState } from "./primitives/QueryState";
import { SetSwitcher } from "./primitives/SetSwitcher";
import { useCoverage } from "./use-evals-data";

/** Categorise a plain count with the matrix rules (0 gap, 1-2 thin, 3+ robust). */
function countBadge(count: number, title?: string) {
  return (
    <CategoryBadge
      category={matrixCategory({ dedicated: count, sharedOnly: 0 }, 1)}
      count={count}
      title={title}
    />
  );
}

interface CoverageTabProps {
  readonly set: EvalSet;
  readonly onSetChange: (set: EvalSet) => void;
}

export function CoverageTab({ set, onSetChange }: CoverageTabProps) {
  const coverage = useCoverage(set);
  const doc = coverage.data;

  return (
    <div className="flex flex-col gap-4">
      <SetSwitcher value={set} onChange={onSetChange} />
      <QueryState
        isLoading={coverage.isLoading}
        error={coverage.error as Error | null}
        what="the coverage document"
      />
      {doc ? (
        <>
          <ChartCard
            title="Known gaps"
            description="What this case store cannot see today. Anything listed here is a blind spot: failures of these kinds would go unmeasured until cases are authored or checks re-admitted."
          >
            <div className="flex flex-col gap-2 text-sm">
              <p>
                <span className="font-semibold">Unused expected fields:</span>{" "}
                {doc.knownGaps.unusedExpectedFields.join(", ") || "none"}
              </p>
              <p>
                <span className="font-semibold">
                  Info-only checks (reported, never gating):
                </span>{" "}
                {doc.knownGaps.infoOnlyChecks.join(", ") || "none"}
              </p>
              <p>
                <span className="font-semibold">
                  Catalog datasets with no active case:
                </span>{" "}
                {doc.knownGaps.catalogDatasetsNoCase.join(", ") || "none"}
              </p>
              {Object.keys(doc.knownGaps.uncoveredParameters).length ? (
                <p>
                  <span className="font-semibold">Unexercised parameters:</span>{" "}
                  {Object.entries(doc.knownGaps.uncoveredParameters)
                    .map(([name, ids]) => `${name} (${ids.join(", ")})`)
                    .join("; ")}
                </p>
              ) : null}
              {Object.keys(doc.knownGaps.uncoveredContextLayers).length ? (
                <p>
                  <span className="font-semibold">
                    Unexercised context layers:
                  </span>{" "}
                  {Object.entries(doc.knownGaps.uncoveredContextLayers)
                    .map(([name, ids]) => `${name} (${ids.join(", ")})`)
                    .join("; ")}
                </p>
              ) : null}
            </div>
          </ChartCard>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <KpiCard
              label="Cases"
              value={`${doc.caseCount}`}
              hint={Object.entries(doc.statuses)
                .map(([status, count]) => `${status} ${count}`)
                .join(" · ")}
            />
            <KpiCard label="Active" value={`${doc.activeCount}`} />
            <KpiCard
              label="Caseset version"
              value={doc.casesetVersion.slice(0, 8)}
              hint="runs recorded against older versions join by uid"
            />
            <KpiCard
              label="Multi-turn"
              value={`${doc.multiTurn.conversations}`}
              hint={`${doc.multiTurn.turns} turns`}
            />
          </div>

          {doc.targets ? (
            <ChartCard
              title="Targets"
              description={`From TARGETS.yml${doc.targets.meta.status ? ` (${doc.targets.meta.status})` : ""}.`}
            >
              <div className="flex flex-wrap gap-2">
                <Badge variant="info">
                  overall {fmtPct(doc.targets.overall, 0)}
                </Badge>
                {Object.entries(doc.targets.sets).flatMap(
                  ([setName, block]) => [
                    ...(block.overall !== null
                      ? [
                          <Badge key={setName} variant="outline">
                            {setName} {fmtPct(block.overall, 0)}
                          </Badge>,
                        ]
                      : []),
                    ...Object.entries(block.targets).map(([cohort, target]) => (
                      <Badge key={`${setName}-${cohort}`} variant="outline">
                        {setName}/{cohort} {fmtPct(target, 0)}
                      </Badge>
                    )),
                  ]
                )}
              </div>
            </ChartCard>
          ) : null}

          <ChartCard
            title="Bucket coverage (active cases)"
            description="How many active cases can reach each failure dimension through a dedicated gating check. Shared-only cases can be measured but their failures cannot be attributed to the bucket."
          >
            <Table className="text-sm">
              <TableHeader>
                <TableRow>
                  <TableHead>bucket</TableHead>
                  <TableHead>coverage</TableHead>
                  <TableHead className="text-right">dedicated</TableHead>
                  <TableHead className="text-right">shared-only</TableHead>
                  <TableHead className="text-right">of active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {BUCKETS.map((bucket) => {
                  const cov = doc.bucketCoverage[bucket];
                  const total = cov.dedicated + cov.sharedOnly;
                  return (
                    <TableRow key={bucket}>
                      <TableCell className="font-mono text-xs">
                        {bucket}
                      </TableCell>
                      <TableCell>
                        <CategoryBadge
                          category={matrixCategory(
                            {
                              dedicated: cov.dedicated,
                              sharedOnly: cov.sharedOnly,
                            },
                            doc.activeCount
                          )}
                          count={total}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        {cov.dedicated}
                      </TableCell>
                      <TableCell className="text-right">
                        {cov.sharedOnly}
                      </TableCell>
                      <TableCell className="text-right">
                        {doc.activeCount
                          ? fmtPct(total / doc.activeCount, 0)
                          : "–"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ChartCard>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <ChartCard
              title="Groups"
              description="Active cases per group; the badge applies the coverage floor to the group's active count."
            >
              <Table className="text-sm">
                <TableHeader>
                  <TableRow>
                    <TableHead>group</TableHead>
                    <TableHead>active</TableHead>
                    <TableHead className="text-right">cases</TableHead>
                    <TableHead>statuses</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doc.groups.map((group) => (
                    <TableRow key={group.group}>
                      <TableCell className="font-mono text-xs">
                        {group.group}
                      </TableCell>
                      <TableCell>{countBadge(group.active)}</TableCell>
                      <TableCell className="text-right">
                        {group.cases}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground/70">
                        {Object.entries(group.statuses)
                          .map(([status, count]) => `${status} ${count}`)
                          .join(", ")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ChartCard>

            <ChartCard
              title="Expected-field census"
              description="Which expectations the active cases set, and the checks each field switches on. A GAP field means its checks can never fire."
            >
              <Table className="text-sm">
                <TableHeader>
                  <TableRow>
                    <TableHead>field</TableHead>
                    <TableHead>cases</TableHead>
                    <TableHead>switches on</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doc.expectedFields.map((field) => (
                    <TableRow key={field.field}>
                      <TableCell className="font-mono text-xs">
                        {field.field}
                      </TableCell>
                      <TableCell>{countBadge(field.cases)}</TableCell>
                      <TableCell className="text-xs text-muted-foreground/70">
                        {field.switchesOn}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ChartCard>
          </div>

          {doc.datasetCoverage ? (
            <ChartCard
              title="Dataset coverage (project-zeno catalog)"
              description={
                (doc.datasetCoverage.source
                  ? `Catalog snapshot project-zeno@${doc.datasetCoverage.source.sha.slice(0, 7)}, synced ${doc.datasetCoverage.source.synced}. `
                  : "") +
                "Cases per catalog dataset; answer-graded cases are the ones that exercise a dataset's prompt and presentation instructions. GAP badges and ×0 features are coverage holes."
              }
            >
              <Table className="text-sm">
                <TableHeader>
                  <TableRow>
                    <TableHead>id</TableHead>
                    <TableHead>dataset</TableHead>
                    <TableHead>cases</TableHead>
                    <TableHead>answer-graded</TableHead>
                    <TableHead>parameters</TableHead>
                    <TableHead>context layers</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doc.datasetCoverage.datasets.map((dataset) => (
                    <TableRow key={dataset.datasetId}>
                      <TableCell>{dataset.datasetId}</TableCell>
                      <TableCell className="text-xs">
                        {dataset.datasetName}
                        {dataset.missingInstructions.length > 0 ? (
                          <span className="text-muted-foreground/70">
                            {" "}
                            (missing: {dataset.missingInstructions.join(", ")})
                          </span>
                        ) : null}
                      </TableCell>
                      <TableCell>{countBadge(dataset.cases)}</TableCell>
                      <TableCell>{countBadge(dataset.answerGraded)}</TableCell>
                      <TableCell className="text-xs">
                        {dataset.parameters.length
                          ? dataset.parameters.map((parameter, index) => (
                              <span
                                key={parameter.name}
                                className={
                                  parameter.cases === 0
                                    ? "text-destructive"
                                    : "text-muted-foreground/70"
                                }
                              >
                                {index > 0 ? ", " : ""}
                                {parameter.name} ×{parameter.cases}
                              </span>
                            ))
                          : "–"}
                      </TableCell>
                      <TableCell className="text-xs">
                        {dataset.contextLayers.length
                          ? dataset.contextLayers.map((layer, index) => (
                              <span
                                key={layer.name}
                                className={
                                  layer.cases === 0
                                    ? "text-destructive"
                                    : "text-muted-foreground/70"
                                }
                              >
                                {index > 0 ? ", " : ""}
                                {layer.name} ×{layer.cases}
                              </span>
                            ))
                          : "–"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ChartCard>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
