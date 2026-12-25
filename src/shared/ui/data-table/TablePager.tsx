import { useId } from "react";
import { Button } from "@/src/shared/ui/coss/button";
import { PAGE_SIZES, type PageSize } from "@/src/shared/lib/data-table";
import { formatCount } from "@/src/shared/lib/number-format";

/** "1–100 of 312", rows per page, Previous and Next, under a paged table. */
export function TablePager({
  first,
  last,
  total,
  page,
  lastPage,
  pageSize,
  onPage,
  onPageSize,
}: {
  first: number;
  last: number;
  total: number;
  page: number;
  lastPage: number;
  pageSize: PageSize;
  onPage: (page: number) => void;
  onPageSize: (size: PageSize) => void;
}) {
  const sizeId = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
      <p className="tabular-nums">
        {formatCount(first)}–{formatCount(last)} of {formatCount(total)}
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor={sizeId}>Rows per page</label>
        <select
          id={sizeId}
          value={pageSize}
          onChange={(e) => {
            const size = PAGE_SIZES.find((n) => `${n}` === e.target.value);
            if (size) onPageSize(size);
          }}
          className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {PAGE_SIZES.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <Button
          size="xs"
          variant="outline"
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
        >
          Previous
        </Button>
        <Button
          size="xs"
          variant="outline"
          disabled={page === lastPage}
          onClick={() => onPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
