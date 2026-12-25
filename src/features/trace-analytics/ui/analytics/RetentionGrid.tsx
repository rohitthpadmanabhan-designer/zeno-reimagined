import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import type { RetentionResult } from "../../lib/analytics/retention";
import { ChartCard } from "../charts/ChartCard";
import { SEQUENTIAL_BLUE, sequentialBlue } from "../charts/palette";
import { formatCount } from "../../lib/format";

interface RetentionGridProps {
  readonly retention: RetentionResult;
}

/**
 * Cap on retention columns: beyond ~13 weeks the grid becomes an unreadable
 * scroll on wide windows ("All time") and cohort decay past a quarter rarely
 * changes the read.
 */
const MAX_OFFSET_COLUMNS = 13;

/** Weekly cohort retention heat table. */
export function RetentionGrid({ retention }: RetentionGridProps) {
  const { cohorts, maxOffset, weeksInWindow } = retention;

  if (weeksInWindow < 2) {
    return (
      <ChartCard
        title="Weekly retention cohorts"
        help="Share of each week's new users who come back in later weeks."
      >
        <p className="text-sm text-muted-foreground">
          Retention needs at least two calendar weeks of data — widen the date
          range (e.g. “Last month”) to populate the cohort grid.
        </p>
      </ChartCard>
    );
  }

  const shownOffsets = Math.min(maxOffset, MAX_OFFSET_COLUMNS - 1);
  const truncated = maxOffset > shownOffsets;
  const offsets = Array.from({ length: shownOffsets + 1 }, (_, i) => i);

  return (
    <ChartCard
      title="Weekly retention cohorts"
      help="Share of each week's new users who come back in later weeks. Darker blue = better retention."
      info={
        <>
          Each row is a cohort: the users whose first-ever trace fell in that
          calendar week. Reading <em>across</em> a row shows how that cohort
          decays — W1 is the share active one week after joining, W2 two weeks
          after, and so on (W0 is the joining week itself, always 100%). Reading{" "}
          <em>down</em> a column compares cohorts at the same age, which is the
          fair way to judge whether retention is improving. Cells near the
          bottom-right are only partially observed — the window simply
          hasn&apos;t lasted long enough yet.
        </>
      }
    >
      <div className="overflow-x-auto">
        <Table className="text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="font-mono text-[10px] uppercase tracking-[0.05em] text-muted-foreground/70">
                Cohort week
              </TableHead>
              <TableHead className="text-right font-mono text-[10px] uppercase tracking-[0.05em] text-muted-foreground/70">
                Users
              </TableHead>
              {offsets.map((offset) => (
                <TableHead
                  key={offset}
                  className="text-center font-mono text-[10px] text-muted-foreground/70"
                >
                  W{offset}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {cohorts.map((cohort) => (
              <TableRow key={cohort.cohortWeek}>
                <TableCell className="font-mono text-xs whitespace-nowrap">
                  {cohort.cohortWeek}
                </TableCell>
                <TableCell className="text-right font-mono text-xs tabular-nums">
                  {formatCount(cohort.size)}
                </TableCell>
                {offsets.map((offset) => {
                  const cell = cohort.cells[offset];
                  if (!cell || !cell.observed) {
                    return <TableCell key={offset} />;
                  }
                  return (
                    <TableCell
                      key={offset}
                      className="min-w-[44px] text-center font-mono text-xs tabular-nums"
                      style={{
                        backgroundColor: sequentialBlue(cell.rate),
                        color: cell.rate > 0.5 ? "white" : undefined,
                      }}
                      title={`${cell.activeUsers} of ${cohort.size} users active ${offset === 0 ? "in their joining week" : `${offset} week${offset > 1 ? "s" : ""} later`}`}
                    >
                      {(cell.rate * 100).toFixed(0)}%
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground/70">0%</span>
        <div
          className="h-2 w-[120px] rounded-full"
          style={{
            background: `linear-gradient(90deg, ${SEQUENTIAL_BLUE.from}, ${SEQUENTIAL_BLUE.to})`,
          }}
        />
        <span className="text-[10px] text-muted-foreground/70">
          100% retained
        </span>
        {truncated ? (
          <span className="ml-2 text-[10px] text-muted-foreground/70">
            · showing the first {MAX_OFFSET_COLUMNS} weeks of each cohort
          </span>
        ) : null}
      </div>
    </ChartCard>
  );
}
