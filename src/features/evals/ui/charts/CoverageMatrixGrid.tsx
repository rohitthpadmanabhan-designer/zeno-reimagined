import { Badge } from "@/src/shared/ui/coss/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { BUCKETS } from "../../model/config";
import { matrixCategory, ROBUST_FLOOR } from "../../lib/matrix";
import type { MatrixCategory, MatrixRow } from "../../lib/matrix";

const CATEGORY_STYLE: Record<
  MatrixCategory,
  {
    label: string;
    variant: "success" | "warning" | "error" | "outline";
  }
> = {
  robust: { label: "ROBUST", variant: "success" },
  thin: { label: "THIN", variant: "warning" },
  gap: { label: "GAP", variant: "error" },
  none: { label: "n/a", variant: "outline" },
};

/** Categorical count badge (the coverage language used across the tabs). */
export function CategoryBadge({
  category,
  count,
  title,
}: {
  readonly category: MatrixCategory;
  readonly count?: number;
  readonly title?: string;
}) {
  const style = CATEGORY_STYLE[category];
  const showCount =
    count !== undefined && (category === "robust" || category === "thin");
  return (
    <Badge
      variant={style.variant}
      size="sm"
      className="text-[10px]"
      title={title}
    >
      {style.label}
      {showCount ? ` · ${count}` : ""}
    </Badge>
  );
}

/**
 * Type × dimension measurability matrix from the harness-stamped implied
 * checks, bucketed into the design's high-level categories: ROBUST
 * (>= ROBUST_FLOOR cases measurable via a dedicated check — the
 * audit_cases coverage floor), THIN (some coverage, or shared-only, whose
 * failures cannot be attributed), GAP (cases exist, none measurable), n/a
 * (no cases at all — grey row). Hover a cell for the raw counts.
 */
export function CoverageMatrixGrid({ rows }: { readonly rows: MatrixRow[] }) {
  return (
    <Table className="text-sm">
      <TableHeader>
        <TableRow>
          <TableHead>type</TableHead>
          <TableHead className="text-right">cases</TableHead>
          {BUCKETS.map((bucket) => (
            <TableHead key={bucket} className="text-center">
              {bucket}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.label} className={row.n === 0 ? "opacity-50" : ""}>
            <TableCell className="text-xs">{row.label}</TableCell>
            <TableCell className="text-right text-xs tabular-nums">
              {row.n === 0 ? "–" : row.n}
            </TableCell>
            {BUCKETS.map((bucket) => {
              const cell = row.cells[bucket];
              const category = matrixCategory(cell, row.n);
              const style = CATEGORY_STYLE[category];
              return (
                <TableCell
                  key={bucket}
                  className="text-center"
                  title={
                    row.n === 0
                      ? "no cases"
                      : `${cell.dedicated} via dedicated checks · ${cell.sharedOnly} shared-only (floor ${ROBUST_FLOOR})`
                  }
                >
                  <Badge
                    variant={style.variant}
                    size="sm"
                    className="text-[10px]"
                  >
                    {style.label}
                    {category === "robust" || category === "thin"
                      ? ` · ${cell.dedicated + cell.sharedOnly}`
                      : ""}
                  </Badge>
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
