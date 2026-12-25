import { useMemo, useState } from "react";
import type { TableRow as InsightTableRow } from "@/src/entities/insight";
import { toSentenceCase } from "@/src/shared/lib/format-text/format-text";
import { useTranslation } from "@/src/shared/lib/i18n";
import { formatNumber } from "@/src/shared/lib/number-format";
import { isYearColumn } from "@/src/shared/lib/year-column";
import { Badge } from "@/src/shared/ui/coss/badge";
import { Button } from "@/src/shared/ui/coss/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/shared/ui/coss/table";
import { cn } from "@/src/shared/lib/cn";
import {
  CaretUpIcon,
  CaretDownIcon,
  CaretUpDownIcon,
} from "@phosphor-icons/react";

const DEFAULT_PAGE_SIZE = 10;

/**
 * Slice for the current page. `pageSize: Infinity` disables paging, for
 * fixed-size tables (e.g. a hierarchy) that must read as one unit.
 */
export function paginateRows<T>(
  rows: T[],
  page: number,
  pageSize: number = DEFAULT_PAGE_SIZE
): {
  pageRows: T[];
  /** Index of the first page row within `rows` (0 when not paginating). */
  startIndex: number;
  totalPages: number;
  needsPagination: boolean;
} {
  const needsPagination = rows.length > pageSize;
  const startIndex = needsPagination ? page * pageSize : 0;
  return {
    pageRows: needsPagination
      ? rows.slice(startIndex, startIndex + pageSize)
      : rows,
    startIndex,
    totalPages: needsPagination ? Math.ceil(rows.length / pageSize) : 1,
    needsPagination,
  };
}

/** Column list after applying an optional preferred order and hidden set. */
export function resolveTableColumns(
  allHeaders: string[],
  columnOrder?: string[],
  hiddenColumns?: string[]
): string[] {
  const hidden = new Set(hiddenColumns);
  return (
    columnOrder
      ? [
          ...columnOrder.filter((key) => allHeaders.includes(key)),
          ...allHeaders.filter((key) => !columnOrder.includes(key)),
        ]
      : allHeaders
  ).filter((key) => !hidden.has(key));
}

interface TableWidgetProps {
  data: InsightTableRow[];
  caption?: string;
  columnOrder?: string[];
  hiddenColumns?: string[];
  boldRowWhen?: (row: InsightTableRow) => boolean;
  boldColumns?: string[];
  pageSize?: number;
  wrap?: boolean;
  columnLabel?: (column: string) => string | undefined;
  cellText?: (row: InsightTableRow, column: string) => string | undefined;
}

type SortDir = "asc" | "desc" | null;

export default function TableWidget({
  data,
  caption,
  columnOrder,
  hiddenColumns,
  boldRowWhen,
  boldColumns,
  pageSize = DEFAULT_PAGE_SIZE,
  wrap = false,
  columnLabel,
  cellText,
}: TableWidgetProps) {
  const { t } = useTranslation();
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);
  const [page, setPage] = useState(0);

  const sortedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    if (!sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;
      const cmp =
        typeof aVal === "number" && typeof bVal === "number"
          ? aVal - bVal
          : String(aVal).localeCompare(String(bVal));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  if (!data || data.length === 0) return null;

  const allHeaders = Object.keys(data[0]);
  const headers = resolveTableColumns(allHeaders, columnOrder, hiddenColumns);

  const numericColumns = new Set(
    headers.filter((key) =>
      data.every((row) => row[key] == null || typeof row[key] === "number")
    )
  );

  const formatValue = (
    value: string | number | boolean,
    key: string
  ): string | number | boolean => {
    if (isYearColumn(key)) return value;
    return typeof value === "number" ? formatNumber(value) : value;
  };

  const headerText = (key: string) => columnLabel?.(key) ?? toSentenceCase(key);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      if (sortDir === "asc") setSortDir("desc");
      else if (sortDir === "desc") {
        setSortKey(null);
        setSortDir(null);
      }
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(0);
  };

  const {
    pageRows: pageData,
    startIndex,
    totalPages,
    needsPagination,
  } = paginateRows(sortedData, page, pageSize);

  return (
    <div>
      <Table
        className="bg-transparent text-xs"
        aria-label={caption || t("analysis.table.label")}
      >
        {caption && (
          <TableCaption className="mt-0 mb-2 caption-top text-left text-xs text-muted-foreground">
            {caption}
          </TableCaption>
        )}
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {headers.map((key: string) => (
              <TableHead
                key={key}
                scope="col"
                style={{ whiteSpace: wrap ? "normal" : "pre" }}
                className={cn(
                  "h-8 px-2 font-normal text-[var(--zeno-neutral-500)]",
                  wrap ? "whitespace-normal" : "whitespace-pre",
                  numericColumns.has(key) && "text-end"
                )}
                aria-sort={
                  sortKey === key
                    ? sortDir === "asc"
                      ? "ascending"
                      : "descending"
                    : "none"
                }
              >
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center gap-1 border-none bg-transparent p-0 text-inherit hover:text-foreground focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
                  onClick={() => handleSort(key)}
                  aria-label={t("analysis.table.sortBy", {
                    column: headerText(key),
                  })}
                >
                  {headerText(key)}
                  {sortKey === key ? (
                    sortDir === "asc" ? (
                      <CaretUpIcon size={12} />
                    ) : (
                      <CaretDownIcon size={12} />
                    )
                  ) : (
                    <span
                      className="text-[var(--zeno-neutral-400)]"
                      aria-hidden="true"
                    >
                      <CaretUpDownIcon size={12} />
                    </span>
                  )}
                </button>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageData.map((row: InsightTableRow, rowIndex: number) => {
            const isBoldRow = boldRowWhen?.(row) ?? false;
            return (
              <TableRow
                key={startIndex + rowIndex}
                className="bg-transparent odd:bg-muted/30"
              >
                {headers.map((key: string, cellIndex: number) => {
                  const value = row[key];

                  const isRankKey = key.toLowerCase() === "rank";
                  const isFirstNumericColumn =
                    cellIndex === 0 &&
                    typeof value === "number" &&
                    !isYearColumn(key);

                  if (isRankKey || isFirstNumericColumn) {
                    return (
                      <TableCell key={key} className="px-2 py-1.5 text-center">
                        <Badge className="rounded-full bg-primary px-2 py-1 text-primary-foreground">
                          {formatValue(value, key)}
                        </Badge>
                      </TableCell>
                    );
                  }
                  return (
                    <TableCell
                      key={key}
                      className={cn(
                        "px-2 py-1.5 tabular-nums [&:nth-child(2)]:font-medium",
                        numericColumns.has(key) && "text-end",
                        isBoldRow
                          ? "font-bold"
                          : boldColumns?.includes(key)
                            ? "font-medium"
                            : undefined
                      )}
                    >
                      {cellText?.(row, key) ?? formatValue(value, key)}
                    </TableCell>
                  );
                })}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {needsPagination && (
        <div className="mt-2 flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">
            {t("analysis.table.range", {
              from: formatNumber(startIndex + 1),
              to: formatNumber(
                Math.min(startIndex + pageSize, sortedData.length)
              ),
              total: formatNumber(sortedData.length),
            })}
          </span>
          <div className="flex gap-1">
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
            >
              {t("analysis.table.previous")}
            </Button>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
            >
              {t("analysis.table.next")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
