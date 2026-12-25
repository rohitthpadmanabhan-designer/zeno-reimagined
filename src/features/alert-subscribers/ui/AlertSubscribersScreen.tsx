import { useMemo, useState } from "react";
import { BellRingingIcon, DownloadSimpleIcon } from "@phosphor-icons/react";
import { downloadCsv } from "@/src/shared/lib/csv";
import {
  DEFAULT_PAGE_SIZE,
  nextSort,
  pageOf,
  type PageSize,
} from "@/src/shared/lib/data-table";
import { formatLoadedAt } from "@/src/shared/lib/format-date";
import { countLabel, formatCount } from "@/src/shared/lib/number-format";
import { Button } from "@/src/shared/ui/coss/button";
import { Spinner } from "@/src/shared/ui/coss/spinner";
import {
  EmptyState,
  ListStatusBar,
  TablePager,
} from "@/src/shared/ui/data-table";
import { toaster } from "@/src/shared/ui/toaster";
import { useAdminSubscriptions } from "../api/admin-subscriptions";
import {
  NO_FILTERS,
  filterSubscriptions,
  hasFilters,
  optionsOf,
  type SubscriptionFilters,
} from "../lib/filter-subscriptions";
import { newPerWeek } from "../lib/new-per-week";
import {
  DEFAULT_SORT,
  firstDirection,
  sortSubscriptions,
  type SortKey,
} from "../lib/sort-subscriptions";
import {
  subscriptionsCsvFilename,
  subscriptionsToCsv,
} from "../lib/subscriptions-csv";
import { asOfDay, summarize } from "../lib/summary";
import { SubscriptionFiltersBar } from "./SubscriptionFiltersBar";
import { SubscriptionsTable } from "./SubscriptionsTable";
import { SubscriptionSummaryTiles } from "./SubscriptionSummaryTiles";

const subscriptionsLabel = (n: number) => countLabel(n, "subscription");

/** The superuser Active Subscriptions page: every alert email subscription. */
export function AlertSubscribersScreen() {
  const list = useAdminSubscriptions();

  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE);

  const subscriptions = list.data;
  const filteredRows = useMemo(
    () => (subscriptions ? filterSubscriptions(subscriptions, filters) : []),
    [subscriptions, filters]
  );
  const matches = useMemo(
    () => sortSubscriptions(filteredRows, sort),
    [filteredRows, sort]
  );
  // One reference day from all loaded rows, so the figures and the chart
  // agree and do not move as the filters change.
  const today = useMemo(
    () => asOfDay(subscriptions ?? [], list.dataUpdatedAt),
    [subscriptions, list.dataUpdatedAt]
  );
  const summary = useMemo(
    () => summarize(filteredRows, today),
    [filteredRows, today]
  );
  const weekly = useMemo(
    () => newPerWeek(filteredRows, filters, today),
    [filteredRows, filters, today]
  );
  // The choices come from the rows, so a value the backend adds is listed.
  const aoiTypeOptions = useMemo(
    () => optionsOf(subscriptions?.map((s) => s.aoiType) ?? []),
    [subscriptions]
  );
  const datasetOptions = useMemo(
    () => optionsOf(subscriptions?.map((s) => s.dataset) ?? []),
    [subscriptions]
  );
  const countryOptions = useMemo(
    () => optionsOf(subscriptions?.flatMap((s) => s.country ?? []) ?? []),
    [subscriptions]
  );
  const shown = pageOf(matches, page, pageSize);
  const filtered = hasFilters(filters);

  const updateFilters = (patch: Partial<SubscriptionFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const clearFilters = () => updateFilters(NO_FILTERS);
  const sortBy = (key: SortKey) => {
    setSort((s) => nextSort(s, key, firstDirection(key)));
    setPage(1);
  };
  const changePageSize = (size: PageSize) => {
    setPageSize(size);
    setPage(1);
  };

  // Every matching row, in the table's order, not only the current page.
  const handleDownload = () => {
    const filename = subscriptionsCsvFilename(filtered);
    try {
      downloadCsv(subscriptionsToCsv(matches), filename);
    } catch (err) {
      toaster.create({
        title: "Download failed",
        description: (err as Error).message || "Could not download CSV.",
        type: "error",
        duration: 5000,
      });
      return;
    }
    toaster.create({
      title: "Download started",
      description: `${subscriptionsLabel(matches.length)}, as loaded at ${formatLoadedAt(list.dataUpdatedAt)}.`,
      type: "success",
      duration: 3000,
    });
  };

  const loading = (
    <div className="flex items-center gap-2 text-muted-foreground">
      <Spinner className="size-4" /> Loading subscriptions…
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-full flex-col gap-6 px-4 py-12 md:px-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <BellRingingIcon size={24} />
          <h1 className="text-2xl font-normal text-foreground">
            Active Subscriptions
          </h1>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={handleDownload}
          disabled={list.isError || matches.length === 0}
        >
          <DownloadSimpleIcon />
          {filtered
            ? `Download ${subscriptionsLabel(matches.length)} (CSV)`
            : "Download CSV"}
        </Button>
      </div>

      <SubscriptionFiltersBar
        filters={filters}
        onChange={updateFilters}
        aoiTypeOptions={aoiTypeOptions}
        datasetOptions={datasetOptions}
        countryOptions={countryOptions}
      />

      {list.isPending || (list.isError && list.isFetching) ? (
        loading
      ) : list.isError ? (
        // A failed refetch keeps the old list; don't show it as current.
        <div className="flex items-center gap-3">
          <p className="text-destructive">
            {list.error.message || "Failed to load subscriptions."}
          </p>
          <Button size="xs" variant="outline" onClick={() => list.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* No figures to show for an empty list or no matches. */}
          {matches.length > 0 && (
            <>
              {filtered && (
                <p className="text-xs text-muted-foreground">
                  The figures below count the filtered subscriptions only.
                </p>
              )}
              <SubscriptionSummaryTiles summary={summary} weekly={weekly} />
            </>
          )}
          <ListStatusBar
            count={
              filtered
                ? `${formatCount(matches.length)} of ${subscriptionsLabel(list.data.length)}`
                : subscriptionsLabel(list.data.length)
            }
            onClearFilters={filtered ? clearFilters : undefined}
            loadedAt={list.dataUpdatedAt}
            isFetching={list.isFetching}
            loading={loading}
            onRefresh={() => list.refetch()}
          />

          {list.data.length === 0 ? (
            <EmptyState message="No one subscribes to alert emails yet." />
          ) : matches.length === 0 ? (
            <EmptyState
              message="No subscriptions match these filters."
              onClearFilters={clearFilters}
            />
          ) : (
            <>
              <SubscriptionsTable
                subscriptions={shown.rows}
                sort={sort}
                onSort={sortBy}
              />
              <TablePager
                first={shown.first}
                last={shown.last}
                total={matches.length}
                page={shown.page}
                lastPage={shown.lastPage}
                pageSize={pageSize}
                onPage={setPage}
                onPageSize={changePageSize}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
