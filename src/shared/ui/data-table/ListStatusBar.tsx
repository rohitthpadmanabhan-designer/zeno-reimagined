import type { ReactNode } from "react";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { Button } from "@/src/shared/ui/coss/button";
import { formatLoadedAt } from "@/src/shared/lib/format-date";

/**
 * The line above a loaded list: how many rows match, Clear filters while
 * any filter is on, when the list loaded (or `loading` while it reloads),
 * and Refresh.
 */
export function ListStatusBar({
  count,
  onClearFilters,
  loadedAt,
  isFetching,
  loading,
  onRefresh,
}: {
  /** "12 of 340 users", or "340 users" with no filter on. */
  count: string;
  /** Shows Clear filters; leave it out while no filter is on. */
  onClearFilters?: () => void;
  loadedAt: number;
  isFetching: boolean;
  loading: ReactNode;
  onRefresh: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span aria-live="polite">{count}</span>
      {onClearFilters && (
        <Button
          size="xs"
          variant="ghost"
          className="text-primary"
          onClick={onClearFilters}
        >
          Clear filters
        </Button>
      )}
      <div className="ml-auto text-muted-foreground">
        {isFetching ? (
          loading
        ) : (
          <span>Loaded at {formatLoadedAt(loadedAt)}</span>
        )}
      </div>
      <Button
        size="xs"
        variant="ghost"
        onClick={onRefresh}
        disabled={isFetching}
      >
        <ArrowClockwiseIcon />
        Refresh
      </Button>
    </div>
  );
}
