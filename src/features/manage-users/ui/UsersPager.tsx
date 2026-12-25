import { Button } from "@/src/shared/ui/coss/button";
import { formatCount } from "../lib/format";
import { PAGE_SIZES, type PageSize } from "../lib/paging";

export function UsersPager({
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
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
      <p className="tabular-nums">
        {formatCount(first)}–{formatCount(last)} of {formatCount(total)}
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor="rows-per-page">Rows per page</label>
        <select
          id="rows-per-page"
          className="h-7 rounded-md border border-input bg-background px-2 text-xs text-foreground shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          value={pageSize}
          onChange={(e) => {
            const size = PAGE_SIZES.find((n) => `${n}` === e.target.value);
            if (size) onPageSize(size);
          }}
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
